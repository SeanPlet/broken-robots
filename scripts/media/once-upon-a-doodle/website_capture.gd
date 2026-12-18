extends Node
## Records Once Upon a Doodle for the Broken Robot Studios website.
##
## This file belongs to the website repository. `capture.mjs` copies it into a
## throwaway snapshot of the game and runs it there with Godot's Movie Maker,
## so the game project itself is never changed. Everything on screen is the
## real game: its screens, its transitions, its crayons and its recogniser.
## Drawings are the game's own sample doodles (tests/fixtures), drawn through
## the real canvas with pointer input at a hand-like pace.
##
##   godot --path <snapshot> --write-movie <file.avi> --fixed-fps 30 \
##       res://tests/visual/website_capture.tscn -- \
##       --save-root=<temp> --out=<folder> --look=<look> [--name=<prefix>] [--book=knight]
##
## Looks:
##   room      the title bedroom with the game's own logo and menu hidden, so
##             the website can place its logo and buttons where the game does
##   night     one whole night: title, bedtime, choosing a book, the pages
##             drawn one by one, the ending and the keepsake
##   compare   the knight's first page asking for a sword, answered with
##             --subject=<sword|pizza|...>, and how Dad and the child react
##
## Every look writes <out>/<name>-markers.json: named moments with the movie
## frame they happened on, which capture.mjs uses to cut clips and stills.

const PAGE_PIXELS_PER_FRAME := 20.0
## No single stroke takes longer than this many frames, however long it is.
const LONGEST_STROKE_FRAMES := 54

var _out := ""
var _look := ""
## Prefix of every file this run writes: the look and its take.
var _name := ""
var _frame := 0
var _markers: Array[Dictionary] = []
var _player: Player


func _ready() -> void:
	_out = _option("out", "user://website")
	DirAccess.make_dir_recursive_absolute(_out)
	_look = _option("look", "room")
	_name = _option("name", _look)
	var sides := _option("window", "1920x1080").split("x")
	get_window().size = Vector2i(int(sides[0]), int(sides[1]))
	# A calm recording: lines move on by themselves, and sticker notes stay away.
	Settings.set_value("auto_advance", true)
	Settings.set_value("sticker_notes", false)
	await get_tree().process_frame
	_player = Player.new(self)
	match _look:
		"room":
			await _room()
		"night":
			await _night(_option("book", "knight"), int(_option("pages", "6")))
		"compare":
			await _compare(_option("subject", "sword"))
	_write_markers()
	Router.quit()


func _process(_delta: float) -> void:
	_frame += 1


func _option(key: String, fallback: String) -> String:
	for argument in OS.get_cmdline_user_args():
		if argument.begins_with("--%s=" % key):
			return argument.get_slice("=", 1)
	return fallback


func _mark(moment: String) -> void:
	_markers.append({"moment": moment, "frame": _frame})
	print("mark %s at frame %d" % [moment, _frame])


## A still of exactly what is on screen now.
func _still(moment: String) -> void:
	await RenderingServer.frame_post_draw
	var path := _out.path_join("%s-%s.png" % [_name, moment])
	get_window().get_texture().get_image().save_png(path)
	_mark("still:" + moment)


func _wait(seconds: float) -> void:
	await get_tree().create_timer(seconds).timeout


func _write_markers() -> void:
	var file := FileAccess.open(_out.path_join("%s-markers.json" % _name), FileAccess.WRITE)
	file.store_string(JSON.stringify({"look": _look, "name": _name, "frames": _frame, "markers": _markers}, "  "))
	file.close()


#region Looks

## The bedroom of the title screen, its logo and menu taken away.
func _room() -> void:
	await Services.open()
	await Router.go("title")
	var title := Router.screen as TitleScreen
	title._stage.visible = false
	await _wait(1.5)
	_mark("start")
	await _still("room")
	await _wait(24.0)
	_mark("end")


## A night from the title to the keepsake.
func _night(book_id: String, page_limit: int) -> void:
	await Services.open()
	Services.warm_up()
	await Router.go("title")
	_mark("title")
	await _wait(3.2)
	await _still("title")
	await _wait(0.8)
	_mark("play")
	await _player.press_button("Play")
	await _player.wait_for_screen("bedtime")
	_mark("bedtime")
	await _wait(1.8)
	await _still("bedtime")
	# The bedtime talk runs by itself, then the covers come.
	await _player.until(func() -> bool:
		return Router.screen_name == "select" and not Router.is_changing(), 30000)
	_mark("select")
	await _wait(1.6)
	await _still("select")
	for turn in 2:
		await _player.press_button("Next book")
		await _wait(1.3)
	_mark("choose")
	await _player.choose_book(book_id)
	await _wait(1.2)
	await _still("chosen")
	await _player.press_button("Read this book")
	_mark("read")
	await _player.until(func() -> bool:
		return _player.story() != null and not Router.is_changing(), 20000)
	_mark("story")
	for index in page_limit:
		if not await _wait_for_phase([StorySession.Phase.DRAWING]):
			break
		_mark("page%d-draw" % (index + 1))
		await _wait(0.7)
		await _still("page%d-blank" % (index + 1))
		var page := _player.story().session.page()
		await _sketch(page.id)
		_mark("page%d-drawn" % (index + 1))
		await _wait(0.6)
		await _still("page%d-drawn" % (index + 1))
		await _player.press_button("I’m done!")
		_mark("page%d-done" % (index + 1))
		await _wait(1.8)
		await _still("page%d-reaction" % (index + 1))
	if await _wait_for_phase([StorySession.Phase.ENDING, StorySession.Phase.COMPLETE], 60000):
		_mark("ending")
		await _wait(2.0)
		await _still("ending")
	await _player.until(func() -> bool:
		return Router.screen_name == "keepsake" and not Router.is_changing(), 60000)
	_mark("keepsake")
	await _wait(3.0)
	await _still("keepsake")
	await _wait(3.0)
	_mark("end")


## The knight's first page asks for a sword; here it gets `subject`.
func _compare(subject: String) -> void:
	await Services.open()
	Services.warm_up()
	await Router.go("story", {"book_id": "knight",
		"seed": Stories.seed_opening_with(Stories.book("knight"), "sword")})
	await _wait_for_phase([StorySession.Phase.DRAWING])
	_mark("draw")
	await _wait(0.8)
	await _still("blank")
	await _sketch(subject)
	_mark("drawn")
	await _wait(0.6)
	await _still("drawn")
	await _player.press_button("I’m done!")
	_mark("done")
	var pair := _player.story()._pair
	await _player.until(func() -> bool: return pair.is_talking())
	await _wait(0.6)
	await _still("reaction")
	await _wait(1.4)
	await _still("reaction-late")
	# Dad and the child say what they think, by themselves.
	await _player.until(func() -> bool:
		return _player.story().session.phase != StorySession.Phase.REACTING, 30000)
	_mark("reacted")
	await _wait(1.0)
	_mark("end")

#endregion


#region Hands

## Waits for one of `phases`, never clicking: auto-advance moves the words on.
func _wait_for_phase(phases: Array, patience_ms: int = 40000) -> bool:
	return await _player.until(func() -> bool:
		return _player.story() != null and _player.phase() in phases, patience_ms)


## Draws a sample subject with the real crayons, stroke by stroke.
func _sketch(subject: String) -> void:
	for mark in SampleDoodles.marks(subject):
		await _player._pick_crayon(mark.colour)
		await _player._pick_brush(mark.width)
		await _draw_slowly(Array(mark.points))
		await _player.frames(3)


## One stroke at the pace of a hand: a few page pixels every frame.
func _draw_slowly(points: Array) -> void:
	var paper := _player.canvas()
	var to_window := paper.page_to_global()
	var dense: Array[Vector2] = [points[0]]
	var length := 0.0
	for index in range(1, points.size()):
		var from: Vector2 = points[index - 1]
		var to: Vector2 = points[index]
		length += from.distance_to(to)
		var steps := maxi(1, ceili(from.distance_to(to) / 5.0))
		for step in steps:
			dense.append(from.lerp(to, float(step + 1) / steps))
	var per_frame := maxf(PAGE_PIXELS_PER_FRAME, length / LONGEST_STROKE_FRAMES)
	_player.move(to_window * dense[0])
	_player.press(true)
	var travelled := 0.0
	for index in range(1, dense.size()):
		_player.move(to_window * dense[index], true)
		travelled += dense[index].distance_to(dense[index - 1])
		if travelled >= per_frame:
			travelled = 0.0
			await _player.frames(1)
	_player.press(false)
	await _player.frames(1)

#endregion
