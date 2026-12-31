const assert=require("node:assert/strict"),g=require("./geometry.js");
let rooms=[27,27,16,16,12,9].map((area,i)=>({area,name:"R"+i}));
let plans=g.layouts(15.8,12,.38,.12,1.4,2,rooms);
assert.equal(plans.length,3);
for(let p of plans){
 let all=[...p.rooms,p.pass];for(let a of all){
 assert(a.x>=.38-1e-6&&a.y>=.38-1e-6&&a.x+a.w<=15.42+1e-6&&a.y+a.h<=11.62+1e-6);
 if(a.min)assert(a.w*a.h>=a.min-1e-6);
 for(let b of all)if(a!==b)assert(a.x+a.w<=b.x||b.x+b.w<=a.x||a.y+a.h<=b.y||b.y+b.h<=a.y)
 }}
assert.equal(g.layouts(5,4,.38,.12,1.4,2,rooms).length,0);
let m=g.banquet(20,14,1.8,.9,.55,1.1,1.1,.6);assert(m.count===m.items.length*6);
for(let a of m.items){assert(a.x>=1.1-1e-6&&a.y>=1.1-1e-6&&a.x+a.w<=18.9+1e-6&&a.y+a.h<=12.9+1e-6);
 for(let b of m.items)if(a!==b)assert(a.x+a.w+1.09999<=b.x||b.x+b.w+1.09999<=a.x||a.y+a.h+1.09999<=b.y||b.y+b.h+1.09999<=a.y)}
assert.equal(g.banquet(1,1,1.8,.9,.55,1,1.1,.6).count,0);
assert.equal(g.overlap({xMin:0,xMax:1,yMin:0,yMax:1,zMin:0,zMax:1},{xMin:1,xMax:2,yMin:0,yMax:1,zMin:0,zMax:1}),false);
let a=new Uint8Array(3840*2160*4),b=a.slice();a.fill(255,0,400);b.fill(255,4,404);assert.deepEqual(g.mask(a,b),{added:1,removed:1,union:101});
console.log('PASS: layouts, hall bounds & spacing, touching boxes, 3840x2160 mask delta',m.count);
let plot=g.polygon([[0,0],[20,0],[20,30],[0,30]]);
assert.equal(plot.area,600);assert.equal(plot.perimeter,100);
assert.equal(g.polygon([[0,0],[6,0],[6,2],[2,2],[2,6],[0,6]]).area,20);
assert.throws(()=>g.polygon([[0,0],[5,5],[0,5],[5,0]]));
assert.throws(()=>g.polygon([[0,0],[2,0],[1,0],[1,2]]));
console.log("PASS: site rectangle, concave lot, crossing, backtracking");

const sample = g.layouts(10, 8, 0.3, 0.1, 1.4, 2, [
  {name: "A & B <study>", area: 12}, {name: "Bedroom", area: 14}
])[0];
assert.match(g.drawing(sample), /A &amp; B &lt;study&gt;/);
assert.equal(g.polygon([...plot.points].reverse()).area, plot.area);
assert.throws(() => g.polygon([[0,0],[1,1],[1,1],[2,0]]));
assert.equal(g.banquet(20,14,1.8,.9,.55,1.1,1.1,.6).count, 144);
console.log("PASS: SVG labels, winding order, repeated vertex and seats");
