extends SceneTree
## Records what the website shows of Go Fetch, from the running game. Run it in
## a temporary copy of the game (see docs/MEDIA.md): the game is only ever read.
## Each job drives the real main scene with an isolated, made-up save, so later
## areas can be reached; nothing on screen is painted over or changed.
##
## xvfb-run godot --rendering-driver opengl3 --fixed-fps 60 --resolution 1920x1080 \
##   --path <copy> --script res://website_capture.gd -- --out=/abs/dir --job=screens \
##   --test-save=user://gf_scene_website_screens
##
## Jobs: yard, idle (--breed=corgi), looks, run, screens, road (--part=near|mid|far|end),
## clips (--part=play|catch|upgrade|bath|brush|treat|stroke|dress)
var game:Node
var out:=""
var job:=""
var part:=""
var breed:="golden_retriever"
var step:=1.0/60.0

const BREEDS:=["golden_retriever","corgi","dachshund","cocker_spaniel","border_collie","husky"]
const NAMES:={"golden_retriever":"Sunny","corgi":"Crumpet","dachshund":"Biltong","cocker_spaniel":"Rusty","border_collie":"Domino","husky":"Koda"}
# One row of dressed-up dogs for each set.
const LOOKS:=[
	["golden_retriever",{"head":"straw_hat","neck":"flower_garland"}],["corgi",{"body":"hero_cape"}],["dachshund",{"body":"raincoat","head":"rain_hat"}],
	["cocker_spaniel",{"head":"flower_crown"}],["border_collie",{"neck":"bandana_dots"}],["husky",{"head":"bobble_hat","neck":"knit_scarf"}],
	["golden_retriever",{"head":"royal_crown","body":"star_cape"}],["corgi",{"head":"party_hat","neck":"bow_tie"}],["dachshund",{"body":"striped_jumper"}],
	["cocker_spaniel",{"neck":"bandana_check"}],["border_collie",{"head":"frost_hat","body":"snow_jumper"}],["husky",{"body":"puddle_coat"}]]

func _initialize() -> void: _start.call_deferred()

func _start() -> void:
	for arg in OS.get_cmdline_user_args():
		if arg.begins_with("--out="): out=arg.trim_prefix("--out=")
		elif arg.begins_with("--job="): job=arg.trim_prefix("--job=")
		elif arg.begins_with("--part="): part=arg.trim_prefix("--part=")
		elif arg.begins_with("--breed="): breed=arg.trim_prefix("--breed=")
	DirAccess.make_dir_recursive_absolute(out)
	game=load("res://scenes/main.tscn").instantiate()
	root.add_child(game)
	_draw(false)
	await _wait(.1)
	if game.saves.profile.is_empty():
		push_error("The game gave no save: --test-save must start with user://gf_scene_")
		quit(2)
		return
	_save(489)
	game._apply_settings()
	game.test_mode=false
	match job:
		"yard": await _yard()
		"idle": await _idle()
		"looks": await _looks()
		"run": await _run()
		"screens": await _screens()
		"road": await _road()
		"clips": await _clips()
	print("CAPTURE DONE ",job," ",part)
	await game.sfx.shutdown()
	quit()

# ---- a made-up save ----------------------------------------------------------
func _save(best:int,ranks:=4,dog:="golden_retriever") -> void:
	var p:Dictionary=game.saves.profile.duplicate(true)
	p.tutorial_awarded=true
	p.biscuits=184
	p.lifetime_earned=2400
	p.valid_pb_m=best
	p.furthest_chase_m=best+12
	p.successful_fetches=38
	p.attempts=44
	p.owned_upgrades=[]
	for id in ["throw","running","agility","adventure"]:
		for rank in range(1,ranks+1):
			if id=="agility" and rank==6: continue
			p.owned_upgrades.append("%s_%d"%[id,rank])
	for entry in game.catalog.data.dogs:
		if int(entry.unlock_valid_pb_m)<=best and not p.free_unlocks.has(entry.id): p.free_unlocks.append(entry.id)
	if ranks==6:
		p.free_unlocks.append("festival_launcher")
		p.equipped.thrower="festival_launcher"
	elif ranks>=4:
		p.equipped.thrower="plastic_thrower"
	p.equipped.dog=dog
	p.equipped.toy="tennis_ball"
	p.settings.quality="high"
	p.settings.relaxed_fetch=true
	p.friendship={}
	for id in BREEDS:
		if int(game.catalog.item("dogs",id).unlock_valid_pb_m)<=best: p.friendship[id]={"points":{"golden_retriever":150,"corgi":76}.get(id,32),"visit_points":0,"visit_seq":0,"found":["treat"]}
	p.dog_names=NAMES.duplicate()
	game.saves.profile=p

# ---- time and pictures -------------------------------------------------------
# Software rendering is slow: only frames that are saved are drawn. This needs
# --fixed-fps (undrawn frames are very short) and must go if the game ever gains
# GPU particles, which only move on drawn frames.
func _draw(on:bool) -> void: RenderingServer.render_loop_enabled=on

func _wait(seconds:float) -> void:
	for i in range(maxi(1,roundi(seconds/step))): await process_frame

func _picture() -> Image:
	return root.get_texture().get_image()

func _snap(id:String,settle:=4) -> void:
	_draw(true)
	for i in range(settle): await RenderingServer.frame_post_draw
	_picture().save_png(out.path_join(id+".png"))
	_draw(false)

## Every second frame of real play for a while: 30 pictures a second.
func _film(id:String,seconds:float,each:=Callable()) -> void:
	var folder:=out.path_join(id)
	DirAccess.make_dir_recursive_absolute(folder)
	for i in range(roundi(seconds*30.0)):
		if each.is_valid(): each.call(i/30.0)
		await process_frame
		_draw(true)
		await RenderingServer.frame_post_draw
		_picture().save_jpg(folder.path_join("%04d.jpg"%i),.96)
		_draw(false)

func _throw(accuracy:=.03) -> void:
	for i in range(1200):
		if absf(game.timing_position-.5)<=accuracy: break
		await physics_frame
	game._queue_throw()
	for i in range(600):
		if game.state!=game.State.LAUNCH: break
		await physics_frame

## Runs on, undrawn, until the dog is this far along the road.
func _run_to(metres:float) -> void:
	for i in range(20000):
		if game.state!=game.State.CHASE or game.run.s>=metres: return
		await physics_frame

# ---- dogs on nothing ---------------------------------------------------------
func _environment() -> Environment:
	return (game.find_children("*","WorldEnvironment",true,false)[0] as WorldEnvironment).environment

func _bare() -> void:
	root.transparent_bg=true
	_environment().background_mode=Environment.BG_CLEAR_COLOR
	RenderingServer.set_default_clear_color(Color(0,0,0,0))
	game.backyard.hide()
	game.park.hide()
	game.ui.visible=false
	game.moods.hide()

func _sit(id:String) -> HeroDog:
	game.set_process(true)
	game.saves.profile.equipped.dog=id
	game._show_hub()
	game.home.end()
	game.dog.set_seated(true,true)
	await _wait(1.2)
	game.set_process(false)
	game.home.set_process(false)
	return game.dog.hero

## One exact pose: where it looks, where the tail is, eyes open or smiling.
func _pose(hero:HeroDog,look:Vector2,tail:float,happy:=false) -> void:
	hero.gesture=""
	hero.gesture_wait=99.0
	hero.look=look
	hero.clock=1.0
	hero.tail_sway=tail
	hero.tail_rate=0.0
	hero.tail_width=.34
	hero.ear_angle=Vector2.ZERO
	hero.ear_speed=Vector2.ZERO
	hero.joy=1.0 if happy else 0.0
	hero.touch_level=0.0
	hero.advance(.0001,{"attention":Vector2.ZERO})
	hero.eyes_happy.visible=happy
	hero.eyes_open.visible=not happy

func _yard() -> void:
	var hero:HeroDog=await _sit("golden_retriever")
	_pose(hero,Vector2.ZERO,0.0)
	game.ui.visible=false
	game.moods.hide()
	for wing in game.backyard.find_children("*","YardButterflies",true,false): wing.hide()
	await _snap("yard_with_dog",6)
	# The yard alone, with the shadow the dog throws on it.
	for part_ in game.dog.find_children("*","GeometryInstance3D",true,false): part_.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_SHADOWS_ONLY
	await _snap("yard",6)

## What each dog does while it sits: which way it glances first, and its habit.
const IDLE:={"golden_retriever":[1.0,"tilt"],"corgi":[-1.0,"tilt"],"dachshund":[1.0,"yawn"],"cocker_spaniel":[-1.0,"tilt"],"border_collie":[1.0,"tilt"],"husky":[-1.0,"yawn"]}
const IDLE_LENGTH:=8.7 # three of the game's breaths

func _idle_look(t:float,side:float) -> Vector2:
	if t>=1.3 and t<2.9: return Vector2(side*.9,-.15)
	if t>=6.9 and t<7.8: return Vector2(-side*.65,.2)
	return Vector2.ZERO

## A dog sitting by itself, in a loop with no seam. It is the game's own sitting
## dog; only what the game leaves to chance or lets run on for ever (the glances,
## the habit, the blinks, the beat of tail and tongue) is given a time in it.
func _idle() -> void:
	DirAccess.make_dir_recursive_absolute(out.path_join("idle_"+breed))
	var hero:HeroDog=await _sit(breed)
	_bare()
	var side:float=IDLE[breed][0]
	var count:=roundi(IDLE_LENGTH*30.0)
	hero.gesture=""
	hero.joy=0.0
	# Twice round first: the springs in ears and neck then return to where they were.
	for i in range(count*3+1):
		var k:=i%count
		var t:=k/30.0
		hero.gesture_wait=99.0
		if k==18: hero.start("ear",side)
		elif k==129: hero.start(str(IDLE[breed][1]),side)
		hero.clock=fposmod(t-1.0/30.0,IDLE_LENGTH)
		hero.advance(1.0/30.0,{"attention":_idle_look(t,side)})
		var turn:=TAU*t/IDLE_LENGTH
		hero.pose[HeroDog.JAW]+=.035*(sin(turn*17.0)-sin(hero.clock*TAU/.52))
		hero.pose[HeroDog.T_YAW]-=sin(hero.tail_sway)*hero.tail_width
		hero.tail_sway=fposmod(turn*9.0-2.0*cos(turn),TAU)
		hero.pose[HeroDog.T_YAW]+=sin(hero.tail_sway)*(.27-.10*cos(turn))
		hero._write(hero.pose)
		var blink:=hero.shut
		for at:float in [1.3,2.95,6.85,7.05,8.0]: blink=maxf(blink,1.0-absf(t-at)/.085)
		for id in ["eye_l","eye_r"]: hero.skeleton.set_bone_pose_scale(hero.bones[id],Vector3.ONE.lerp(hero._eye_shut(id),blink))
		if i<count*2: continue
		_draw(true)
		await RenderingServer.frame_post_draw
		# The last picture is the first again, to check the seam with.
		_picture().get_region(Rect2i(860,80,1000,960)).save_png(out.path_join("idle_%s/%04d.png"%[breed,i-count*2]))
		_draw(false)
		if part=="test" and i>count*2+20: break

func _looks() -> void:
	_save(3000,6)
	for i in range(LOOKS.size()):
		var hero:HeroDog=await _sit(LOOKS[i][0])
		game.dog.dress(LOOKS[i][1])
		_bare()
		_pose(game.dog.hero,Vector2([.18,-.12,.05,-.2,.1,-.05][i%6],0),1.2,i%3==1)
		await _snap("look_%02d"%i,3)

## A gallop seen from the side, one full stride.
func _run() -> void:
	game.set_process(false)
	_bare()
	game.dog.hide()
	var hero:=HeroDog.new()
	root.add_child(hero)
	hero.setup(breed)
	hero.rotation.y=-PI*.5
	hero.set_mode(HeroDog.Mode.RUN,true)
	for k in range(120): hero.advance(1.0/120.0/HeroDog.cadence(17.0)*4.0,{"speed":17.0})
	var cam:=Camera3D.new()
	root.add_child(cam)
	cam.projection=Camera3D.PROJECTION_ORTHOGONAL
	cam.size=2.0
	cam.position=Vector3(0,1.1,9)
	cam.look_at(Vector3(0,.72,0))
	cam.current=true
	for i in range(12):
		hero.phase=float(i)/12.0
		hero.advance(.0001,{"speed":17.0})
		await _snap("run_%s_%02d"%[breed,i],2)

# ---- screens -----------------------------------------------------------------
func _screens() -> void:
	_save(1240,5)
	game.saves.profile.chapter_goals=[]
	game._show_hub()
	await _wait(1.6)
	await _snap("home")
	for id in ["dogs","upgrades","equipment","records","goals","achievements"]:
		if id not in ["goals","achievements"]: game._action("hub","")
		await _wait(.3)
		game._action(id,"")
		await _wait(.7)
		await _snap(id)
	game._action("hub","")
	game._action("shop","hats")
	for pick in [["hats","straw_hat"],["outfits","hero_cape"],["home","paddling_pool"],["balls","violet_ball"]]:
		game._action("shop_group",pick[0])
		game._action("shop_pick",pick[1])
		await _wait(.9)
		await _snap("shop_"+pick[0])
	game._action("shop_back","")
	game._action("care","golden_retriever")
	await _wait(1.0)
	await _snap("care")
	game._action("care_tab","tricks")
	await _wait(.3)
	game._action("care_trick","belly")
	await _wait(1.5)
	await _snap("care_trick")

# ---- the road ----------------------------------------------------------------
## Real throws. `near` and `mid` use early upgrades, so the first areas are run
## at the speed a new player runs them.
func _road() -> void:
	var plan:Dictionary={
		"near":{"ranks":3,"best":240,"stops":[["backyard",9.0],["dog_park",84.0],["neighbourhood",176.0]]},
		"mid":{"ranks":5,"best":700,"stops":[["riverside",430.0]]},
		"far":{"ranks":6,"best":2950,"stops":[["woodland",800.0],["countryside",1180.0]]},
		"end":{"ranks":6,"best":2950,"stops":[["coast",1830.0],["festival",2560.0]]}}[part]
	_save(plan.best,plan.ranks,{"near":"golden_retriever","mid":"cocker_spaniel","far":"border_collie","end":"husky"}[part])
	game._show_hub()
	await _wait(.4)
	game._action("play","")
	await _wait(.6)
	await _throw(.008)
	for stop in plan.stops:
		await _run_to(float(stop[1]))
		if game.state!=game.State.CHASE: push_error("ended before "+stop[0]); return
		await _snap("%s_play"%stop[0],1)
		game.ui.visible=false
		await _film(stop[0],3.4)
		game.ui.visible=true
		await _snap("%s_play_b"%stop[0],1)

# ---- clips with the game's own screens ----------------------------------------
func _clips() -> void:
	match part:
		"play","catch":
			_save(146,2)
			game._show_hub()
			await _wait(.5)
			game._action("play","")
			await _wait(1.0)
			if part=="catch":
				await _throw(.05)
				await _run_to(game.run.plan.range_m-14.0)
				await _film("catch",5.4)
				return
			var thrown:=[false]
			await _film("throw",3.6,func(t:float):
				if not thrown[0] and t>1.1 and absf(game.timing_position-.5)<.05:
					thrown[0]=true
					game._queue_throw())
			await _run_to(46.0)
			await _film("chase",4.0)
		"upgrade":
			_save(56,1)
			game.saves.profile.owned_upgrades=["running_1"]
			game.saves.profile.biscuits=96
			game._show_hub()
			await _wait(.4)
			game._action("upgrades","")
			await _wait(.5)
			var steps:=[[.5,"inspect_upgrade","throw_1"],[1.0,"purchase","throw_1"],[1.7,"inspect_upgrade","throw_2"],[2.2,"purchase","throw_2"],[2.9,"inspect_upgrade","running_2"],[3.3,"purchase","running_2"]]
			await _film("upgrade",4.4,func(t:float):
				if not steps.is_empty() and t>=float(steps[0][0]):
					var now:Array=steps.pop_front()
					game._action(now[1],now[2]))
		"bath","brush","treat","stroke":
			var dog_:String={"bath":"golden_retriever","brush":"cocker_spaniel","treat":"corgi","stroke":"husky"}[part]
			_save(2100,5,dog_)
			game._show_hub()
			game._action("care",dog_)
			await _wait(.8)
			game._action("care_"+part,"cheese" if part=="treat" else "")
			await _wait(1.4)
			var next:=[.2]
			await _film(part,4.6,func(t:float):
				if t>=next[0]:
					next[0]=t+{"bath":.55,"brush":.6,"treat":1.5,"stroke":.05}[part]
					game._action("care_next",""))
		"dress":
			_save(2100,5)
			game._show_hub()
			game._action("shop","hats")
			await _wait(.8)
			var picks:=[[.1,"shop_pick","party_hat"],[.9,"shop_pick","flower_crown"],[1.7,"shop_pick","straw_hat"],[2.5,"shop_group","outfits"],[2.6,"shop_pick","hero_cape"],[3.5,"turn_dog","right"],[4.2,"shop_pick","raincoat"]]
			await _film("dress",5.0,func(t:float):
				if not picks.is_empty() and t>=float(picks[0][0]):
					var now:Array=picks.pop_front()
					game._action(now[1],now[2]))
