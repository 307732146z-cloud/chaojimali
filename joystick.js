(function(root){'use strict';class FloatingStick{
 constructor(onChange){this.id=null;this.onChange=onChange;this.axis=0;this.vertical=0;this.radius=48;this.dead=9}
 begin(id,x,y){if(this.id!==null)return false;this.id=id;this.x=x;this.y=y;this.axis=0;this.vertical=0;this.onChange(0,0);return true}
 move(id,x,y){if(id!==this.id)return null;let dx=x-this.x,dy=y-this.y,d=Math.hypot(dx,dy);if(d>this.radius){dx*=this.radius/d;dy*=this.radius/d}this.axis=Math.abs(dx)<=this.dead?0:Math.sign(dx)*(Math.abs(dx)-this.dead)/(this.radius-this.dead);this.vertical=Math.abs(dy)<=this.dead?0:Math.sign(dy)*(Math.abs(dy)-this.dead)/(this.radius-this.dead);this.onChange(this.axis,this.vertical);return{dx,dy}}
 end(id){if(id!==this.id)return false;this.id=null;this.axis=0;this.vertical=0;this.onChange(0,0);return true}
 reset(){if(this.id!==null)this.end(this.id)}
}if(typeof module!=='undefined')module.exports=FloatingStick;root.FloatingStick=FloatingStick})(typeof window!=='undefined'?window:globalThis);
