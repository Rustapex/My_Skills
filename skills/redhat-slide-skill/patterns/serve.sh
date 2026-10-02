#!/bin/bash

DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$DIR"

(sleep 1 && open "http://localhost:8081") &

node server.js
