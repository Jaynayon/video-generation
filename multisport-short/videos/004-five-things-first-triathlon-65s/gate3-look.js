// Video 004 look layer: which light each shot sits in, where it sits in the shared venue, and the per-shot camera table.
// It carries the look approved on the X-sequence test (x-test/look-frame-t6-v2.png) into the film.
// The staging, action and timing of each shot stay in gate3-film.js.

// Which light each shot sits in. Swim is a teal dawn, the wetsuit section early morning,
// transition gold, the run and finish coral, the bonus scene dusk.
export function lightMode(id){
  if(id==='H1'||id[0]==='P')return 'dawn';
  if(id[0]==='W')return 'morning';
  if(id[0]==='X'||id==='H2')return 'gold';
  if(id[0]==='R'||id[0]==='F')return 'coral';
  return 'dusk';
}

// Where each shot's origin sits in the shared venue (render/venue.js). at is [x,z] on the venue map;
// lift raises the venue so its shore sits just above the film's own water surface in the swim and
// shallows shots, which keep that surface (ownWater) because the swimmer is drawn through it.
export function venueSpot(id){
  if(id==='H1')return {at:[-30,30],lift:.80,ownWater:true};               // far out, so the far shore sits low behind the title
  if(id[0]==='P')return {at:[-24,7],lift:.80,ownWater:true};              // out in the swim bay
  if(id==='W2'||id==='W4')return {at:[-13.2,2.5],lift:.24,ownWater:true}; // shallows at the beach
  if(id[0]==='W')return {at:[-2.5,4.4],lift:0};                            // grass beside the swim exit
  if(id==='X1')return {at:[3.45,-2.75],lift:0};                            // crane: racks in front of the lens
  if(id[0]==='X')return {at:[3.45,-.25],lift:0};                           // transition aisle, row D behind
  if(id==='H2')return {at:[16,0],lift:0};                                  // road
  if(id==='R1')return {at:[13,0],lift:0};                                  // road, just out of transition
  if(id[0]==='R')return {at:[29.5,0],lift:0};                              // start of the finish chute
  if(id[0]==='F')return {at:[32.4,0],lift:0};                              // finish arch at the film's x = 1.6
  return {at:[44,-8.2],lift:0};                                            // bench by the lake, after the race
}

// The light setups themselves are shared: render/look.js.
export {createLook} from '../../render/look.js';

// Per-shot camera: position, target, lens, depth of field, and one simple move.
// move.dp and move.dt are the total travel of the camera and its target across the shot;
// the listed position is the shot's midpoint. Shots whose camera is driven in updateShot
// (X1's crane, P4's close view, B2's pull-back) still read their base position from here.
export const SHOT_LOOK={
  H1:{cam:[3.1,1.0,4.2],target:[.3,.95,.1],fov:30,aperture:.0008,move:{dp:[-.35,0,-.45]}},            // waterline, slow push-in
  H2:{cam:[3.4,.7,3.6],target:[0,1.15,0],fov:38,aperture:.0005,move:{dp:[.3,0,-.2]}},                  // low three-quarter front
  P1:{cam:[3.0,.95,4.2],target:[0,.9,-.3],fov:36,aperture:.0004,move:{dp:[-.4,0,-.4]}},              // wide and low over the water
  P2:{cam:[2.2,.92,3.6],target:[0,.9,0],fov:34,aperture:.0008},                                        // inside the pack at the waterline
  P3:{cam:[2.5,.98,3.2],target:[.75,.95,.1],fov:26,aperture:.0012,move:{dp:[-.2,0,-.3]}},                // close on the head
  P4:{cam:[3.8,2.6,5.6],target:[.1,.8,0],fov:34,aperture:.0003,move:{dp:[.3,-.3,0]}},                  // high wide at the field's edge
  W1:{cam:[2.8,.9,5.4],target:[-.1,.95,0],fov:36,aperture:.0003},                                      // low medium-wide, static for the topple
  W2:{cam:[4.2,1.15,3.8],target:[-.05,1.2,0],fov:34,aperture:.0005,move:{dp:[.35,0,.2]}},              // front, tracking backwards
  W3:{cam:[2.3,1.2,4.4],target:[-.35,1.15,0],fov:32,aperture:.0008,move:{dp:[-.3,0,-.5]}},              // medium, slow push-in
  W4:{cam:[4.4,1.0,3.2],target:[-.2,1.2,0],fov:36,aperture:.0005,move:{dp:[.3,0,.15]}},                // front tracking out of the water
  X1:{cam:[0,4.4,8],target:[0,.85,0],fov:42,aperture:.0002},                                           // crane, driven in updateShot
  X2:{cam:[2.0,.75,5.0],target:[0,1.15,0],fov:38,aperture:.0004},                                      // low, with the orbit from updateShot
  X3:{cam:[2.8,1.0,5.2],target:[.15,1.15,-.2],fov:36,aperture:.0005,move:{dp:[-.25,0,-.3]}},           // low medium, sign above
  X4:{cam:[3.4,.85,4.6],target:[.5,1.1,-.1],fov:38,aperture:.0005,move:{dp:[.4,0,0],dt:[.4,0,0]}},    // low three-quarter tracking
  R1:{cam:[3.0,.8,5.0],target:[.1,1.1,0],fov:36,aperture:.0004,move:{dp:[-.5,.1,-.5]}},                // low side, slow move in
  R2:{cam:[2.4,.8,5.4],target:[0,1.05,0],fov:34,aperture:.0004,move:{dp:[.25,0,0]}},                    // low, legs prominent
  R3:{cam:[4.2,1.1,3.0],target:[0,1.2,0],fov:34,aperture:.0006,move:{dp:[.4,0,.3]}},                   // front three-quarter, dolly back
  F1:{cam:[5.0,.9,1.5],target:[-1.1,1.35,.1],fov:38,aperture:.0004,move:{dp:[-.3,0,0]}},                // low wide in the chute
  F2:{cam:[1.2,1.0,4.8],target:[-1.2,1.0,-.3],fov:34,aperture:.0005,move:{dp:[.3,0,0],dt:[.3,0,0]}},   // side tracking along the barrier
  F3:{cam:[6.9,.6,1.2],target:[2.3,1.35,-.15],fov:40,aperture:.0005,move:{dp:[-.4,0,0]}},                 // low front at the line
  B1:{cam:[2.6,.9,5.2],target:[.3,.85,.1],fov:34,aperture:.0006,move:{dp:[-.2,0,-.2]}},                // low medium on the bench
  B2:{cam:[2.8,1.1,5.6],target:[.45,.9,.2],fov:35,aperture:.0005},                                     // pull-back, driven in updateShot
};
