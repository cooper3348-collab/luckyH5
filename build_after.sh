#!/usr/bin/env bash

cp -f config.js ./dist/build/h5/
mv -f ./dist/build/h5/locale/langs/zh-Hans.json ./dist/build/h5/locale/zh-cn.json
rm -r ./dist/build/h5/locale/langs