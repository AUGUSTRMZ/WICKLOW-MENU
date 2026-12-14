'use strict';
const fs = require('node:fs');
const path = require('node:path');

const output = path.join(__dirname,'dist-vercel');
const publicFiles = ['index.html','personal.html','css','js','assets'];
fs.mkdirSync(output,{recursive:true});
for (const name of publicFiles) {
  const destination = path.join(output,name);
  fs.rmSync(destination,{recursive:true,force:true});
  fs.cpSync(path.join(__dirname,name),destination,{recursive:true});
}
