import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
const source=readFileSync('stem_lab/stem_tool_raptorhunt.js','utf8');
const start=indexOfOrThrow(source, 'function layoutTargetLabel('),end=indexOfOrThrow(source, '        canvasEl._rhCommand', { from: start });
const layout=Function('return ('+source.slice(start,end).trim()+')')();
describe('Raptor target caption placement',()=>{
  // Use the same cached rectangles as the flight loop without a WebGL scene.
  const geometry=source.slice(indexOfOrThrow(source, 'function freeTargetRegions('),indexOfOrThrow(source, 'function clampProjectedTarget('));
  const place=Function(geometry+'\nreturn placeEdgeIndicator;')();

  it('keeps a bearing clear of a low flying pilot, meters, and controls as the camera moves',()=>{
    const hud={width:568,height:210,instruments:[
      {left:157,right:411,top:0,bottom:68},
      {left:236,right:332,top:73,bottom:137},
      {left:419,right:558,top:160,bottom:206}
    ]};
    const pilot={left:228,right:340,top:126,bottom:207},prev={edge:''};
    const clear=({x,y},r)=>x+24<=r.left || x-24>=r.right || y+24<=r.top || y-24>=r.bottom;
    const blocked=[...hud.instruments,pilot];
    for(const [edge,x,y] of [['top',284,34],['right-bottom',534,176],['left',34,85],['bottom',284,176]]){
      const point=place(edge,x,y,hud,pilot,prev);
      expect(blocked.every(r=>clear(point,r))).toBe(true);
      expect(point.x).toBeGreaterThanOrEqual(32);
      expect(point.x).toBeLessThanOrEqual(hud.width-32);
      expect(point.y).toBeGreaterThanOrEqual(32);
      expect(point.y).toBeLessThanOrEqual(hud.height-32);
    }
    const regions=hud.markerRegions;
    const xs=[282,285,281,286,285,287].map(x=>place('bottom',x,176,hud,pilot,prev).x);
    expect(Math.max(...xs)-Math.min(...xs)).toBeLessThan(10);
    expect(place('bottom',461,108,hud,pilot,prev)).toMatchObject({x:461,y:108});
    expect(hud.markerRegions).toBe(regions);
  });

  it('keeps the complete caption inside narrow and wide viewports at every edge',()=>{
    for(const [width,height] of [[240,240],[320,420],[420,620],[1100,760]]){
      for(const x of [34,width/2,width-34])for(const y of [34,height/2,height-34]){
        const result=layout(x,y,width,height),left=x-24+result.left,top=y-24+result.top;
        expect(left).toBeGreaterThanOrEqual(8);expect(left+result.width).toBeLessThanOrEqual(width-8);
        expect(top).toBeGreaterThanOrEqual(8);expect(top+44).toBeLessThanOrEqual(height-8);
      }
    }
  });
  it('flips the caption above low targets without shifting the target itself',()=>{
    const low=layout(200,386,400,420),high=layout(200,80,400,420);
    expect(low.top+44).toBeLessThan(0);expect(high.top).toBeGreaterThan(48);
    expect(low.left).toBe(high.left);
  });
  it('holds one placement while the prey jitters across the lower boundary',()=>{
    let placement='',previousTop=null,flips=0;
    const samples=[335.5,336.5,335.5,336.5,335.2,336.2,335.8,336.8];
    for(const y of samples){
      const result=layout(200,y,400,420,placement);
      if(placement&&result.placement!==placement)flips++;
      if(previousTop!==null&&placement===result.placement)expect(Math.abs(result.top-previousTop)).toBeLessThan(2);
      placement=result.placement;previousTop=result.top;
    }
    expect(flips).toBe(1);expect(placement).toBe('above');
    expect(layout(200,320,400,420,placement).placement).toBe('above');
    expect(layout(200,310,400,420,placement).placement).toBe('below');
  });
  it('immediately moves a clipping caption above even when it was below',()=>{
    for(const [width,height] of [[240,240],[320,420],[1100,760]]){
      const y=height-34,result=layout(width/2,y,width,height,'below');
      expect(result.placement).toBe('above');
      expect(y-24+result.top+44).toBeLessThanOrEqual(height-8);
    }
  });
  it('releases prior placement for a newly acquired target and adapts to a resize',()=>{
    expect(layout(200,330,400,420,'above').placement).toBe('above');
    expect(layout(200,330,400,420,'').placement).toBe('below');
    const resized=layout(160,360,320,380,'below');
    expect(resized.placement).toBe('above');
    expect(360-24+resized.top+44).toBeLessThanOrEqual(372);
    expect(layout(160,360,320,680,resized.placement).placement).toBe('below');
  });
});
