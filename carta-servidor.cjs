'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const files = ['js/data/food.js', 'js/data/beer.js', 'js/data/whisky.js', 'js/boni-carta.js', 'js/boni-prompt.js'];
const catalog = files.map(file => fs.readFileSync(path.join(__dirname,file),'utf8')).join('\n');
module.exports = vm.runInNewContext(catalog+'\n({...BoniCarta, BoniPrompt});');
