#!/bin/sh
# The studio home page's loop of Once Upon a Doodle: the green dragon, drawn
# and then in the story, cut from the game's own film (media/film, made by
# encode.mjs). Run from the repository's root; needs ffmpeg.
set -e
film=src/games/once-upon-a-doodle/media/film/bedtime-story.webm
out=public/games/once-upon-a-doodle
cut="[0:v]split[a][b];[a]trim=30.1:36,setpts=PTS-STARTPTS[draw];[b]trim=38.2:41.2,setpts=PTS-STARTPTS[fire];[draw][fire]concat=n=2,scale=960:-2:flags=lanczos,format=yuv420p[v]"
ffmpeg -v error -y -i "$film" -filter_complex "$cut" -map "[v]" -an \
  -c:v libsvtav1 -preset 5 -crf 36 -g 150 "$out/card.webm"
ffmpeg -v error -y -i "$film" -filter_complex "$cut" -map "[v]" -an \
  -c:v libx264 -preset slow -crf 25 -profile:v high -level 4.0 \
  -movflags +faststart "$out/card.mp4"
ffmpeg -v error -y -ss 5.2 -i "$out/card.mp4" -frames:v 1 -c:v libwebp \
  -quality 84 "$out/card-poster.webp"
