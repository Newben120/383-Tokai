#!/bin/bash
# the three rooms with their doors open
S=/tmp/claude-0/s/355662375045/scratchpad
SET=wc=1 WH=${WH:-640x640} JOBS=4 $S/tools/cv.sh $1 "${2:-t3|3|-8.50,2.62,.42|-9.55,1.85,.95|80|day|in;t5|5|-8.52,2.62,.42|-9.6,1.85,.95|80|day|in;t1|1|-8.15,2.75,.60|-9.3,1.9,1.10|85|day|in;u3|3|-9.45,2.6,-.36|-9.85,1.95,-1.1|85|day|in;w3|3|-8.5,2.6,-.30|-8.72,2.05,-1.2|85|day|in;c1|1|-7.2,2.55,-.1|-9.6,2.2,.12|80|day|in}"
cat $S/w/$1/v.log | grep -v "png\|^[a-z0-9]*$" | sort -u | head; cd $S; python3 tools/sheet.py v/$1.jpg 3 640 640 $(cd $S; ls -tr w/$1/*.png)
