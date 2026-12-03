(()=>{var Ju=0,Xc=1,Ku=2;var Qr=1,Bo=2,tr=3,ki=0,en=1,An=2,cs=0,Hi=1,ea=2,qc=3,Yc=4,$u=5;var hs=100,ju=101,Qu=102,ef=103,tf=104,nf=200,sf=201,rf=202,af=203,Zc=204,Jc=205,of=206,lf=207,cf=208,hf=209,uf=210,ff=211,df=212,pf=213,mf=214,ro=0,ao=1,oo=2,Gs=3,lo=4,co=5,ho=6,uo=7,zo=0,gf=1,xf=2,ni=0,Kc=1,$c=2,jc=3,ta=4,Qc=5,eh=6,th=7;var nh=300,us=301,nr=302,ko=303,Ho=304,Vs=1e3,Qn=1001,fo=1002,Bt=1003,_f=1004;var na=1005;var jt=1006,Go=1007;var vi=1008;var an=1009,ih=1010,sh=1011,ir=1012,Vo=1013,Vn=1014,Wn=1015,Xn=1016,Wo=1017,Xo=1018,fs=1020,rh=35902,ah=35899,oh=1021,lh=1022,qn=1023,xi=1026,Mi=1027,ch=1028,qo=1029,Gi=1030,Yo=1031;var Zo=1033,ia=33776,sa=33777,ra=33778,aa=33779,Jo=35840,Ko=35841,$o=35842,jo=35843,Qo=36196,el=37492,tl=37496,nl=37488,il=37489,oa=37490,sl=37491,rl=37808,al=37809,ol=37810,ll=37811,cl=37812,hl=37813,ul=37814,fl=37815,dl=37816,pl=37817,ml=37818,gl=37819,xl=37820,_l=37821,yl=36492,vl=36494,Ml=36495,bl=36283,Sl=36284,la=36285,wl=36286;var Ar=2300,po=2301,io=2302,Uc=2303,Fc=2400,Oc=2401,Bc=2402;var yf=3200;var Tl=0,vf=1,bi="",$t="srgb",Rr="srgb-linear",Cr="linear",at="srgb";var so=7680;var Mf=519,bf=512,Sf=513,wf=514,hh=515,Tf=516,Ef=517,uh=518,fh=519,dh=35044;var ph="300 es",Sn=2e3,Ws=2001;function mp(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function gp(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}function Ir(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function Af(){let n=Ir("canvas");return n.style.display="block",n}var yu={},Xs=null;function Pr(...n){let e="THREE."+n.shift();Xs?Xs("log",e,...n):console.log(e,...n)}function Rf(n){let e=n[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=n[1];t&&t.isStackTrace?n[0]+=" "+t.getLocation():n[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return n}function Be(...n){n=Rf(n);let e="THREE."+n.shift();if(Xs)Xs("warn",e,...n);else{let t=n[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...n)}}function ke(...n){n=Rf(n);let e="THREE."+n.shift();if(Xs)Xs("error",e,...n);else{let t=n[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...n)}}function Er(...n){let e=n.join(" ");e in yu||(yu[e]=!0,Be(...n))}function Cf(n,e,t){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:i()}}setTimeout(r,t)})}var If={[ro]:ro,[oo]:ho,[lo]:lo,[Gs]:co,[ao]:ao,[ho]:oo,[uo]:uo,[co]:Gs},ei=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){let i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){let i=this._listeners;if(i===void 0)return;let s=i[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let i=t[e.type];if(i!==void 0){e.target=this;let s=i.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},qt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var uc=Math.PI/180,Lr=180/Math.PI;function ds(){let n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(qt[n&255]+qt[n>>8&255]+qt[n>>16&255]+qt[n>>24&255]+"-"+qt[e&255]+qt[e>>8&255]+"-"+qt[e>>16&15|64]+qt[e>>24&255]+"-"+qt[t&63|128]+qt[t>>8&255]+"-"+qt[t>>16&255]+qt[t>>24&255]+qt[i&255]+qt[i>>8&255]+qt[i>>16&255]+qt[i>>24&255]).toLowerCase()}function et(n,e,t){return Math.max(e,Math.min(t,n))}function xp(n,e){return(n%e+e)%e}function fc(n,e,t){return(1-t)*n+t*e}function Pf(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function El(n){switch(n.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Lf(n,e){if(e.constructor===Float32Array)return n;let t=El(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(n/t,-1)}function Df(n,e){if(e.constructor===Float32Array)return n;let t=El(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(n*t)}var yh=class yh{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,i=this.y,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6],this.y=s[1]*t+s[4]*i+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=et(this.x,e.x,t.x),this.y=et(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=et(this.x,e,t),this.y=et(this.y,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(et(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(et(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let i=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*i-a*s+e.x,this.y=r*s+a*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};yh.prototype.isVector2=!0;var We=yh,wn=class{constructor(e=0,t=0,i=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=s}static slerpFlat(e,t,i,s,r,a,o){let l=i[s+0],c=i[s+1],u=i[s+2],d=i[s+3],f=r[a+0],p=r[a+1],x=r[a+2],M=r[a+3];if(d!==M||l!==f||c!==p||u!==x){let g=l*f+c*p+u*x+d*M;g<0&&(f=-f,p=-p,x=-x,M=-M,g=-g);let m=1-o;if(g<.9995){let b=Math.acos(g),C=Math.sin(b);m=Math.sin(m*b)/C,o=Math.sin(o*b)/C,l=l*m+f*o,c=c*m+p*o,u=u*m+x*o,d=d*m+M*o}else{l=l*m+f*o,c=c*m+p*o,u=u*m+x*o,d=d*m+M*o;let b=1/Math.sqrt(l*l+c*c+u*u+d*d);l*=b,c*=b,u*=b,d*=b}}e[t]=l,e[t+1]=c,e[t+2]=u,e[t+3]=d}static multiplyQuaternionsFlat(e,t,i,s,r,a){let o=i[s],l=i[s+1],c=i[s+2],u=i[s+3],d=r[a],f=r[a+1],p=r[a+2],x=r[a+3];return e[t]=o*x+u*d+l*p-c*f,e[t+1]=l*x+u*f+c*d-o*p,e[t+2]=c*x+u*p+o*f-l*d,e[t+3]=u*x-o*d-l*f-c*p,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,s){return this._x=e,this._y=t,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let i=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(i/2),u=o(s/2),d=o(r/2),f=l(i/2),p=l(s/2),x=l(r/2);switch(a){case"XYZ":this._x=f*u*d+c*p*x,this._y=c*p*d-f*u*x,this._z=c*u*x+f*p*d,this._w=c*u*d-f*p*x;break;case"YXZ":this._x=f*u*d+c*p*x,this._y=c*p*d-f*u*x,this._z=c*u*x-f*p*d,this._w=c*u*d+f*p*x;break;case"ZXY":this._x=f*u*d-c*p*x,this._y=c*p*d+f*u*x,this._z=c*u*x+f*p*d,this._w=c*u*d-f*p*x;break;case"ZYX":this._x=f*u*d-c*p*x,this._y=c*p*d+f*u*x,this._z=c*u*x-f*p*d,this._w=c*u*d+f*p*x;break;case"YZX":this._x=f*u*d+c*p*x,this._y=c*p*d+f*u*x,this._z=c*u*x-f*p*d,this._w=c*u*d-f*p*x;break;case"XZY":this._x=f*u*d-c*p*x,this._y=c*p*d-f*u*x,this._z=c*u*x+f*p*d,this._w=c*u*d+f*p*x;break;default:Be("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let i=t/2,s=Math.sin(i);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,i=t[0],s=t[4],r=t[8],a=t[1],o=t[5],l=t[9],c=t[2],u=t[6],d=t[10],f=i+o+d;if(f>0){let p=.5/Math.sqrt(f+1);this._w=.25/p,this._x=(u-l)*p,this._y=(r-c)*p,this._z=(a-s)*p}else if(i>o&&i>d){let p=2*Math.sqrt(1+i-o-d);this._w=(u-l)/p,this._x=.25*p,this._y=(s+a)/p,this._z=(r+c)/p}else if(o>d){let p=2*Math.sqrt(1+o-i-d);this._w=(r-c)/p,this._x=(s+a)/p,this._y=.25*p,this._z=(l+u)/p}else{let p=2*Math.sqrt(1+d-i-o);this._w=(a-s)/p,this._x=(r+c)/p,this._y=(l+u)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(et(this.dot(e),-1,1)))}rotateTowards(e,t){let i=this.angleTo(e);if(i===0)return this;let s=Math.min(1,t/i);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let i=e._x,s=e._y,r=e._z,a=e._w,o=t._x,l=t._y,c=t._z,u=t._w;return this._x=i*u+a*o+s*c-r*l,this._y=s*u+a*l+r*o-i*c,this._z=r*u+a*c+i*l-s*o,this._w=a*u-i*o-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){let i=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(i=-i,s=-s,r=-r,a=-a,o=-o);let l=1-t;if(o<.9995){let c=Math.acos(o),u=Math.sin(c);l=Math.sin(l*c)/u,t=Math.sin(t*c)/u,this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this._onChangeCallback()}else this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this.normalize();return this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},vh=class vh{constructor(e=0,t=0,i=0){this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(vu.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(vu.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6]*s,this.y=r[1]*t+r[4]*i+r[7]*s,this.z=r[2]*t+r[5]*i+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*i+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*i+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*i+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,i=this.y,s=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*s-o*i),u=2*(o*t-r*s),d=2*(r*i-a*t);return this.x=t+l*c+a*d-o*u,this.y=i+l*u+o*c-r*d,this.z=s+l*d+r*u-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*i+r[8]*s,this.y=r[1]*t+r[5]*i+r[9]*s,this.z=r[2]*t+r[6]*i+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=et(this.x,e.x,t.x),this.y=et(this.y,e.y,t.y),this.z=et(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=et(this.x,e,t),this.y=et(this.y,e,t),this.z=et(this.z,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(et(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let i=e.x,s=e.y,r=e.z,a=t.x,o=t.y,l=t.z;return this.x=s*l-r*o,this.y=r*a-i*l,this.z=i*o-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return dc.copy(this).projectOnVector(e),this.sub(dc)}reflect(e){return this.sub(dc.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(et(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y,s=this.z-e.z;return t*t+i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){let s=Math.sin(t)*e;return this.x=s*Math.sin(i),this.y=Math.cos(t)*e,this.z=s*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};vh.prototype.isVector3=!0;var z=vh,dc=new z,vu=new wn,Mh=class Mh{constructor(e,t,i,s,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,o,l,c)}set(e,t,i,s,r,a,o,l,c){let u=this.elements;return u[0]=e,u[1]=s,u[2]=o,u[3]=t,u[4]=r,u[5]=l,u[6]=i,u[7]=a,u[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],u=i[4],d=i[7],f=i[2],p=i[5],x=i[8],M=s[0],g=s[3],m=s[6],b=s[1],C=s[4],w=s[7],R=s[2],A=s[5],_=s[8];return r[0]=a*M+o*b+l*R,r[3]=a*g+o*C+l*A,r[6]=a*m+o*w+l*_,r[1]=c*M+u*b+d*R,r[4]=c*g+u*C+d*A,r[7]=c*m+u*w+d*_,r[2]=f*M+p*b+x*R,r[5]=f*g+p*C+x*A,r[8]=f*m+p*w+x*_,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],u=e[8];return t*a*u-t*o*c-i*r*u+i*o*l+s*r*c-s*a*l}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],u=e[8],d=u*a-o*c,f=o*l-u*r,p=c*r-a*l,x=t*d+i*f+s*p;if(x===0)return this.set(0,0,0,0,0,0,0,0,0);let M=1/x;return e[0]=d*M,e[1]=(s*c-u*i)*M,e[2]=(o*i-s*a)*M,e[3]=f*M,e[4]=(u*t-s*l)*M,e[5]=(s*r-o*t)*M,e[6]=p*M,e[7]=(i*l-c*t)*M,e[8]=(a*t-i*r)*M,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*a+c*o)+a+e,-s*c,s*l,-s*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return Er("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(pc.makeScale(e,t)),this}rotate(e){return Er("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(pc.makeRotation(-e)),this}translate(e,t){return Er("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(pc.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<9;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}};Mh.prototype.isMatrix3=!0;var He=Mh,pc=new He,Mu=new He().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),bu=new He().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function _p(){let n={enabled:!0,workingColorSpace:Rr,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===at&&(s.r=gi(s.r),s.g=gi(s.g),s.b=gi(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===at&&(s.r=Hs(s.r),s.g=Hs(s.g),s.b=Hs(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===bi?Cr:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[Rr]:{primaries:e,whitePoint:i,transfer:Cr,toXYZ:Mu,fromXYZ:bu,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:$t},outputColorSpaceConfig:{drawingBufferColorSpace:$t}},[$t]:{primaries:e,whitePoint:i,transfer:at,toXYZ:Mu,fromXYZ:bu,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:$t}}}),n}var je=_p();function gi(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function Hs(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var ws,mo=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{ws===void 0&&(ws=Ir("canvas")),ws.width=e.width,ws.height=e.height;let s=ws.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),i=ws}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Ir("canvas");t.width=e.width,t.height=e.height;let i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);let s=i.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=gi(r[a]/255)*255;return i.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(gi(t[i]/255)*255):t[i]=gi(t[i]);return{data:t,width:e.width,height:e.height}}else return Be("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},yp=0,qs=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:yp++}),this.uuid=ds(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(mc(s[a].image)):r.push(mc(s[a]))}else r=mc(s);i.url=r}return t||(e.images[this.uuid]=i),i}};function mc(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?mo.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(Be("Texture: Unable to serialize Texture."),{})}var vp=0,gc=new z,Qt=class n extends ei{constructor(e=n.DEFAULT_IMAGE,t=n.DEFAULT_MAPPING,i=Qn,s=Qn,r=jt,a=vi,o=qn,l=an,c=n.DEFAULT_ANISOTROPY,u=bi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:vp++}),this.uuid=ds(),this.name="",this.source=new qs(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new We(0,0),this.repeat=new We(1,1),this.center=new We(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new He,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(gc).x}get height(){return this.source.getSize(gc).y}get depth(){return this.source.getSize(gc).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let i=e[t];if(i===void 0){Be(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Be(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==nh)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Vs:e.x=e.x-Math.floor(e.x);break;case Qn:e.x=e.x<0?0:1;break;case fo:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Vs:e.y=e.y-Math.floor(e.y);break;case Qn:e.y=e.y<0?0:1;break;case fo:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Qt.DEFAULT_IMAGE=null;Qt.DEFAULT_MAPPING=nh;Qt.DEFAULT_ANISOTROPY=1;var bh=class bh{constructor(e=0,t=0,i=0,s=1){this.x=e,this.y=t,this.z=i,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,s){return this.x=e,this.y=t,this.z=i,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*i+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*i+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*i+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*i+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,s,r,l=e.elements,c=l[0],u=l[4],d=l[8],f=l[1],p=l[5],x=l[9],M=l[2],g=l[6],m=l[10];if(Math.abs(u-f)<.01&&Math.abs(d-M)<.01&&Math.abs(x-g)<.01){if(Math.abs(u+f)<.1&&Math.abs(d+M)<.1&&Math.abs(x+g)<.1&&Math.abs(c+p+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let C=(c+1)/2,w=(p+1)/2,R=(m+1)/2,A=(u+f)/4,_=(d+M)/4,S=(x+g)/4;return C>w&&C>R?C<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(C),s=A/i,r=_/i):w>R?w<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(w),i=A/s,r=S/s):R<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(R),i=_/r,s=S/r),this.set(i,s,r,t),this}let b=Math.sqrt((g-x)*(g-x)+(d-M)*(d-M)+(f-u)*(f-u));return Math.abs(b)<.001&&(b=1),this.x=(g-x)/b,this.y=(d-M)/b,this.z=(f-u)/b,this.w=Math.acos((c+p+m-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=et(this.x,e.x,t.x),this.y=et(this.y,e.y,t.y),this.z=et(this.z,e.z,t.z),this.w=et(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=et(this.x,e,t),this.y=et(this.y,e,t),this.z=et(this.z,e,t),this.w=et(this.w,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(et(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};bh.prototype.isVector4=!0;var bt=bh,go=class extends ei{constructor(e=1,t=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:jt,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=i.depth,this.scissor=new bt(0,0,e,t),this.scissorTest=!1,this.viewport=new bt(0,0,e,t),this.textures=[];let s=i.count;for(let r=0;r<s;r++)this.textures[r]=new Qt({width:e,height:t,depth:i.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:jt,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=i,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new qs(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},un=class extends go{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}},Dr=class extends Qt{constructor(e=null,t=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=Bt,this.minFilter=Bt,this.wrapR=Qn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var xo=class extends Qt{constructor(e=null,t=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=Bt,this.minFilter=Bt,this.wrapR=Qn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var Oo=class Oo{constructor(e,t,i,s,r,a,o,l,c,u,d,f,p,x,M,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,o,l,c,u,d,f,p,x,M,g)}set(e,t,i,s,r,a,o,l,c,u,d,f,p,x,M,g){let m=this.elements;return m[0]=e,m[4]=t,m[8]=i,m[12]=s,m[1]=r,m[5]=a,m[9]=o,m[13]=l,m[2]=c,m[6]=u,m[10]=d,m[14]=f,m[3]=p,m[7]=x,m[11]=M,m[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Oo().fromArray(this.elements)}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){let t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),i.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,i=e.elements,s=1/Ts.setFromMatrixColumn(e,0).length(),r=1/Ts.setFromMatrixColumn(e,1).length(),a=1/Ts.setFromMatrixColumn(e,2).length();return t[0]=i[0]*s,t[1]=i[1]*s,t[2]=i[2]*s,t[3]=0,t[4]=i[4]*r,t[5]=i[5]*r,t[6]=i[6]*r,t[7]=0,t[8]=i[8]*a,t[9]=i[9]*a,t[10]=i[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,i=e.x,s=e.y,r=e.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(s),c=Math.sin(s),u=Math.cos(r),d=Math.sin(r);if(e.order==="XYZ"){let f=a*u,p=a*d,x=o*u,M=o*d;t[0]=l*u,t[4]=-l*d,t[8]=c,t[1]=p+x*c,t[5]=f-M*c,t[9]=-o*l,t[2]=M-f*c,t[6]=x+p*c,t[10]=a*l}else if(e.order==="YXZ"){let f=l*u,p=l*d,x=c*u,M=c*d;t[0]=f+M*o,t[4]=x*o-p,t[8]=a*c,t[1]=a*d,t[5]=a*u,t[9]=-o,t[2]=p*o-x,t[6]=M+f*o,t[10]=a*l}else if(e.order==="ZXY"){let f=l*u,p=l*d,x=c*u,M=c*d;t[0]=f-M*o,t[4]=-a*d,t[8]=x+p*o,t[1]=p+x*o,t[5]=a*u,t[9]=M-f*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){let f=a*u,p=a*d,x=o*u,M=o*d;t[0]=l*u,t[4]=x*c-p,t[8]=f*c+M,t[1]=l*d,t[5]=M*c+f,t[9]=p*c-x,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){let f=a*l,p=a*c,x=o*l,M=o*c;t[0]=l*u,t[4]=M-f*d,t[8]=x*d+p,t[1]=d,t[5]=a*u,t[9]=-o*u,t[2]=-c*u,t[6]=p*d+x,t[10]=f-M*d}else if(e.order==="XZY"){let f=a*l,p=a*c,x=o*l,M=o*c;t[0]=l*u,t[4]=-d,t[8]=c*u,t[1]=f*d+M,t[5]=a*u,t[9]=p*d-x,t[2]=x*d-p,t[6]=o*u,t[10]=M*d+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Mp,e,bp)}lookAt(e,t,i){let s=this.elements;return ln.subVectors(e,t),ln.lengthSq()===0&&(ln.z=1),ln.normalize(),Ci.crossVectors(i,ln),Ci.lengthSq()===0&&(Math.abs(i.z)===1?ln.x+=1e-4:ln.z+=1e-4,ln.normalize(),Ci.crossVectors(i,ln)),Ci.normalize(),Ia.crossVectors(ln,Ci),s[0]=Ci.x,s[4]=Ia.x,s[8]=ln.x,s[1]=Ci.y,s[5]=Ia.y,s[9]=ln.y,s[2]=Ci.z,s[6]=Ia.z,s[10]=ln.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],u=i[1],d=i[5],f=i[9],p=i[13],x=i[2],M=i[6],g=i[10],m=i[14],b=i[3],C=i[7],w=i[11],R=i[15],A=s[0],_=s[4],S=s[8],B=s[12],N=s[1],O=s[5],k=s[9],Z=s[13],L=s[2],J=s[6],$=s[10],K=s[14],se=s[3],q=s[7],E=s[11],P=s[15];return r[0]=a*A+o*N+l*L+c*se,r[4]=a*_+o*O+l*J+c*q,r[8]=a*S+o*k+l*$+c*E,r[12]=a*B+o*Z+l*K+c*P,r[1]=u*A+d*N+f*L+p*se,r[5]=u*_+d*O+f*J+p*q,r[9]=u*S+d*k+f*$+p*E,r[13]=u*B+d*Z+f*K+p*P,r[2]=x*A+M*N+g*L+m*se,r[6]=x*_+M*O+g*J+m*q,r[10]=x*S+M*k+g*$+m*E,r[14]=x*B+M*Z+g*K+m*P,r[3]=b*A+C*N+w*L+R*se,r[7]=b*_+C*O+w*J+R*q,r[11]=b*S+C*k+w*$+R*E,r[15]=b*B+C*Z+w*K+R*P,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[4],s=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],u=e[2],d=e[6],f=e[10],p=e[14],x=e[3],M=e[7],g=e[11],m=e[15],b=l*p-c*f,C=o*p-c*d,w=o*f-l*d,R=a*p-c*u,A=a*f-l*u,_=a*d-o*u;return t*(M*b-g*C+m*w)-i*(x*b-g*R+m*A)+s*(x*C-M*R+m*_)-r*(x*w-M*A+g*_)}determinantAffine(){let e=this.elements,t=e[0],i=e[4],s=e[8],r=e[1],a=e[5],o=e[9],l=e[2],c=e[6],u=e[10];return t*(a*u-o*c)-i*(r*u-o*l)+s*(r*c-a*l)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=i),this}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],u=e[8],d=e[9],f=e[10],p=e[11],x=e[12],M=e[13],g=e[14],m=e[15],b=t*o-i*a,C=t*l-s*a,w=t*c-r*a,R=i*l-s*o,A=i*c-r*o,_=s*c-r*l,S=u*M-d*x,B=u*g-f*x,N=u*m-p*x,O=d*g-f*M,k=d*m-p*M,Z=f*m-p*g,L=b*Z-C*k+w*O+R*N-A*B+_*S;if(L===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let J=1/L;return e[0]=(o*Z-l*k+c*O)*J,e[1]=(s*k-i*Z-r*O)*J,e[2]=(M*_-g*A+m*R)*J,e[3]=(f*A-d*_-p*R)*J,e[4]=(l*N-a*Z-c*B)*J,e[5]=(t*Z-s*N+r*B)*J,e[6]=(g*w-x*_-m*C)*J,e[7]=(u*_-f*w+p*C)*J,e[8]=(a*k-o*N+c*S)*J,e[9]=(i*N-t*k-r*S)*J,e[10]=(x*A-M*w+m*b)*J,e[11]=(d*w-u*A-p*b)*J,e[12]=(o*B-a*O-l*S)*J,e[13]=(t*O-i*B+s*S)*J,e[14]=(M*C-x*R-g*b)*J,e[15]=(u*R-d*C+f*b)*J,this}scale(e){let t=this.elements,i=e.x,s=e.y,r=e.z;return t[0]*=i,t[4]*=s,t[8]*=r,t[1]*=i,t[5]*=s,t[9]*=r,t[2]*=i,t[6]*=s,t[10]*=r,t[3]*=i,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,s))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let i=Math.cos(t),s=Math.sin(t),r=1-i,a=e.x,o=e.y,l=e.z,c=r*a,u=r*o;return this.set(c*a+i,c*o-s*l,c*l+s*o,0,c*o+s*l,u*o+i,u*l-s*a,0,c*l-s*o,u*l+s*a,r*l*l+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,s,r,a){return this.set(1,i,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,i){let s=this.elements,r=t._x,a=t._y,o=t._z,l=t._w,c=r+r,u=a+a,d=o+o,f=r*c,p=r*u,x=r*d,M=a*u,g=a*d,m=o*d,b=l*c,C=l*u,w=l*d,R=i.x,A=i.y,_=i.z;return s[0]=(1-(M+m))*R,s[1]=(p+w)*R,s[2]=(x-C)*R,s[3]=0,s[4]=(p-w)*A,s[5]=(1-(f+m))*A,s[6]=(g+b)*A,s[7]=0,s[8]=(x+C)*_,s[9]=(g-b)*_,s[10]=(1-(f+M))*_,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,i){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinantAffine();if(r===0)return i.set(1,1,1),t.identity(),this;let a=Ts.set(s[0],s[1],s[2]).length(),o=Ts.set(s[4],s[5],s[6]).length(),l=Ts.set(s[8],s[9],s[10]).length();r<0&&(a=-a),Fn.copy(this);let c=1/a,u=1/o,d=1/l;return Fn.elements[0]*=c,Fn.elements[1]*=c,Fn.elements[2]*=c,Fn.elements[4]*=u,Fn.elements[5]*=u,Fn.elements[6]*=u,Fn.elements[8]*=d,Fn.elements[9]*=d,Fn.elements[10]*=d,t.setFromRotationMatrix(Fn),i.x=a,i.y=o,i.z=l,this}makePerspective(e,t,i,s,r,a,o=Sn,l=!1){let c=this.elements,u=2*r/(t-e),d=2*r/(i-s),f=(t+e)/(t-e),p=(i+s)/(i-s),x,M;if(l)x=r/(a-r),M=a*r/(a-r);else if(o===Sn)x=-(a+r)/(a-r),M=-2*a*r/(a-r);else if(o===Ws)x=-a/(a-r),M=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=u,c[4]=0,c[8]=f,c[12]=0,c[1]=0,c[5]=d,c[9]=p,c[13]=0,c[2]=0,c[6]=0,c[10]=x,c[14]=M,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,i,s,r,a,o=Sn,l=!1){let c=this.elements,u=2/(t-e),d=2/(i-s),f=-(t+e)/(t-e),p=-(i+s)/(i-s),x,M;if(l)x=1/(a-r),M=a/(a-r);else if(o===Sn)x=-2/(a-r),M=-(a+r)/(a-r);else if(o===Ws)x=-1/(a-r),M=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=u,c[4]=0,c[8]=0,c[12]=f,c[1]=0,c[5]=d,c[9]=0,c[13]=p,c[2]=0,c[6]=0,c[10]=x,c[14]=M,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<16;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}};Oo.prototype.isMatrix4=!0;var ct=Oo,Ts=new z,Fn=new ct,Mp=new z(0,0,0),bp=new z(1,1,1),Ci=new z,Ia=new z,ln=new z,Su=new ct,wu=new wn,Hn=class n{constructor(e=0,t=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,s=this._order){return this._x=e,this._y=t,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],u=s[9],d=s[2],f=s[6],p=s[10];switch(t){case"XYZ":this._y=Math.asin(et(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-u,p),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-et(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(et(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-d,p),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-et(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(f,p),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(et(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-u,c),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-et(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-u,p),this._y=0);break;default:Be("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return Su.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Su,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return wu.setFromEuler(this),this.setFromQuaternion(wu,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Hn.DEFAULT_ORDER="XYZ";var Nr=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Sp=0,Tu=new z,Es=new wn,hi=new ct,Pa=new z,_r=new z,wp=new z,Tp=new wn,Eu=new z(1,0,0),Au=new z(0,1,0),Ru=new z(0,0,1),Cu={type:"added"},Ep={type:"removed"},As={type:"childadded",child:null},xc={type:"childremoved",child:null},At=class n extends ei{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Sp++}),this.uuid=ds(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let e=new z,t=new Hn,i=new wn,s=new z(1,1,1);function r(){i.setFromEuler(t,!1)}function a(){t.setFromQuaternion(i,void 0,!1)}t._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ct},normalMatrix:{value:new He}}),this.matrix=new ct,this.matrixWorld=new ct,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Nr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Es.setFromAxisAngle(e,t),this.quaternion.multiply(Es),this}rotateOnWorldAxis(e,t){return Es.setFromAxisAngle(e,t),this.quaternion.premultiply(Es),this}rotateX(e){return this.rotateOnAxis(Eu,e)}rotateY(e){return this.rotateOnAxis(Au,e)}rotateZ(e){return this.rotateOnAxis(Ru,e)}translateOnAxis(e,t){return Tu.copy(e).applyQuaternion(this.quaternion),this.position.add(Tu.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Eu,e)}translateY(e){return this.translateOnAxis(Au,e)}translateZ(e){return this.translateOnAxis(Ru,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(hi.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?Pa.copy(e):Pa.set(e,t,i);let s=this.parent;this.updateWorldMatrix(!0,!1),_r.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?hi.lookAt(_r,Pa,this.up):hi.lookAt(Pa,_r,this.up),this.quaternion.setFromRotationMatrix(hi),s&&(hi.extractRotation(s.matrixWorld),Es.setFromRotationMatrix(hi),this.quaternion.premultiply(Es.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(ke("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Cu),As.child=e,this.dispatchEvent(As),As.child=null):ke("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Ep),xc.child=e,this.dispatchEvent(xc),xc.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),hi.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),hi.multiply(e.parent.matrixWorld)),e.applyMatrix4(hi),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Cu),As.child=e,this.dispatchEvent(As),As.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,s=this.children.length;i<s;i++){let a=this.children[i].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(_r,e,wp),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(_r,Tp,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,i=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*i-r[8]*s,r[13]+=i-r[1]*t-r[5]*i-r[9]*s,r[14]+=s-r[2]*t-r[6]*i-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t,i=!1){let s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),t===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,i)}}toJSON(e){let t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,u=l.length;c<u;c++){let d=l[c];r(e.shapes,d)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(e.animations,l))}}if(t){let o=a(e.geometries),l=a(e.materials),c=a(e.textures),u=a(e.images),d=a(e.shapes),f=a(e.skeletons),p=a(e.animations),x=a(e.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),u.length>0&&(i.images=u),d.length>0&&(i.shapes=d),f.length>0&&(i.skeletons=f),p.length>0&&(i.animations=p),x.length>0&&(i.nodes=x)}return i.object=s,i;function a(o){let l=[];for(let c in o){let u=o[c];delete u.metadata,l.push(u)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){let s=e.children[i];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};At.DEFAULT_UP=new z(0,1,0);At.DEFAULT_MATRIX_AUTO_UPDATE=!0;At.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var hn=class extends At{constructor(){super(),this.isGroup=!0,this.type="Group"}},Ap={type:"move"},Ys=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new hn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new hn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new z,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new z),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new hn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new z,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new z,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(let M of e.hand.values()){let g=t.getJointPose(M,i),m=this._getHandJoint(c,M);g!==null&&(m.matrix.fromArray(g.transform.matrix),m.matrix.decompose(m.position,m.quaternion,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=g.radius),m.visible=g!==null}let u=c.joints["index-finger-tip"],d=c.joints["thumb-tip"],f=u.position.distanceTo(d.position),p=.02,x=.005;c.inputState.pinching&&f>p+x?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&f<=p-x&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(s=t.getPose(e.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Ap)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let i=new hn;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}},Nf={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Ii={h:0,s:0,l:0},La={h:0,s:0,l:0};function _c(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}var ze=class{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=$t){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,je.colorSpaceToWorking(this,t),this}setRGB(e,t,i,s=je.workingColorSpace){return this.r=e,this.g=t,this.b=i,je.colorSpaceToWorking(this,s),this}setHSL(e,t,i,s=je.workingColorSpace){if(e=xp(e,1),t=et(t,0,1),i=et(i,0,1),t===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+t):i+t-i*t,a=2*i-r;this.r=_c(a,r,e+1/3),this.g=_c(a,r,e),this.b=_c(a,r,e-1/3)}return je.colorSpaceToWorking(this,s),this}setStyle(e,t=$t){function i(r){r!==void 0&&parseFloat(r)<1&&Be("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:Be("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);Be("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=$t){let i=Nf[e.toLowerCase()];return i!==void 0?this.setHex(i,t):Be("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=gi(e.r),this.g=gi(e.g),this.b=gi(e.b),this}copyLinearToSRGB(e){return this.r=Hs(e.r),this.g=Hs(e.g),this.b=Hs(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=$t){return je.workingToColorSpace(Yt.copy(this),e),Math.round(et(Yt.r*255,0,255))*65536+Math.round(et(Yt.g*255,0,255))*256+Math.round(et(Yt.b*255,0,255))}getHexString(e=$t){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=je.workingColorSpace){je.workingToColorSpace(Yt.copy(this),t);let i=Yt.r,s=Yt.g,r=Yt.b,a=Math.max(i,s,r),o=Math.min(i,s,r),l,c,u=(o+a)/2;if(o===a)l=0,c=0;else{let d=a-o;switch(c=u<=.5?d/(a+o):d/(2-a-o),a){case i:l=(s-r)/d+(s<r?6:0);break;case s:l=(r-i)/d+2;break;case r:l=(i-s)/d+4;break}l/=6}return e.h=l,e.s=c,e.l=u,e}getRGB(e,t=je.workingColorSpace){return je.workingToColorSpace(Yt.copy(this),t),e.r=Yt.r,e.g=Yt.g,e.b=Yt.b,e}getStyle(e=$t){je.workingToColorSpace(Yt.copy(this),e);let t=Yt.r,i=Yt.g,s=Yt.b;return e!==$t?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(e,t,i){return this.getHSL(Ii),this.setHSL(Ii.h+e,Ii.s+t,Ii.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(Ii),e.getHSL(La);let i=fc(Ii.h,La.h,t),s=fc(Ii.s,La.s,t),r=fc(Ii.l,La.l,t);return this.setHSL(i,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,i=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*i+r[6]*s,this.g=r[1]*t+r[4]*i+r[7]*s,this.b=r[2]*t+r[5]*i+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Yt=new ze;ze.NAMES=Nf;var Ur=class n{constructor(e,t=1,i=1e3){this.isFog=!0,this.name="",this.color=new ze(e),this.near=t,this.far=i}clone(){return new n(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},Fr=class extends At{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Hn,this.environmentIntensity=1,this.environmentRotation=new Hn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},On=new z,ui=new z,yc=new z,fi=new z,Rs=new z,Cs=new z,Iu=new z,vc=new z,Mc=new z,bc=new z,Sc=new bt,wc=new bt,Tc=new bt,mi=class n{constructor(e=new z,t=new z,i=new z){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,s){s.subVectors(i,t),On.subVectors(e,t),s.cross(On);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,i,s,r){On.subVectors(s,t),ui.subVectors(i,t),yc.subVectors(e,t);let a=On.dot(On),o=On.dot(ui),l=On.dot(yc),c=ui.dot(ui),u=ui.dot(yc),d=a*c-o*o;if(d===0)return r.set(0,0,0),null;let f=1/d,p=(c*l-o*u)*f,x=(a*u-o*l)*f;return r.set(1-p-x,x,p)}static containsPoint(e,t,i,s){return this.getBarycoord(e,t,i,s,fi)===null?!1:fi.x>=0&&fi.y>=0&&fi.x+fi.y<=1}static getInterpolation(e,t,i,s,r,a,o,l){return this.getBarycoord(e,t,i,s,fi)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,fi.x),l.addScaledVector(a,fi.y),l.addScaledVector(o,fi.z),l)}static getInterpolatedAttribute(e,t,i,s,r,a){return Sc.setScalar(0),wc.setScalar(0),Tc.setScalar(0),Sc.fromBufferAttribute(e,t),wc.fromBufferAttribute(e,i),Tc.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(Sc,r.x),a.addScaledVector(wc,r.y),a.addScaledVector(Tc,r.z),a}static isFrontFacing(e,t,i,s){return On.subVectors(i,t),ui.subVectors(e,t),On.cross(ui).dot(s)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,s){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,i,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return On.subVectors(this.c,this.b),ui.subVectors(this.a,this.b),On.cross(ui).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return n.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return n.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,s,r){return n.getInterpolation(e,this.a,this.b,this.c,t,i,s,r)}containsPoint(e){return n.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return n.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let i=this.a,s=this.b,r=this.c,a,o;Rs.subVectors(s,i),Cs.subVectors(r,i),vc.subVectors(e,i);let l=Rs.dot(vc),c=Cs.dot(vc);if(l<=0&&c<=0)return t.copy(i);Mc.subVectors(e,s);let u=Rs.dot(Mc),d=Cs.dot(Mc);if(u>=0&&d<=u)return t.copy(s);let f=l*d-u*c;if(f<=0&&l>=0&&u<=0&&l-u>0)return a=l/(l-u),t.copy(i).addScaledVector(Rs,a);bc.subVectors(e,r);let p=Rs.dot(bc),x=Cs.dot(bc);if(x>=0&&p<=x)return t.copy(r);let M=p*c-l*x;if(M<=0&&c>=0&&x<=0)return o=c/(c-x),t.copy(i).addScaledVector(Cs,o);let g=u*x-p*d;if(g<=0&&d-u>=0&&p-x>=0)return Iu.subVectors(r,s),o=(d-u)/(d-u+(p-x)),t.copy(s).addScaledVector(Iu,o);let m=1/(g+M+f);return a=M*m,o=f*m,t.copy(i).addScaledVector(Rs,a).addScaledVector(Cs,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Ni=class{constructor(e=new z(1/0,1/0,1/0),t=new z(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(Bn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(Bn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let i=Bn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let i=e.geometry;if(i!==void 0){let r=i.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,Bn):Bn.fromBufferAttribute(r,a),Bn.applyMatrix4(e.matrixWorld),this.expandByPoint(Bn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Da.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Da.copy(i.boundingBox)),Da.applyMatrix4(e.matrixWorld),this.union(Da)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Bn),Bn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(yr),Na.subVectors(this.max,yr),Is.subVectors(e.a,yr),Ps.subVectors(e.b,yr),Ls.subVectors(e.c,yr),Pi.subVectors(Ps,Is),Li.subVectors(Ls,Ps),ts.subVectors(Is,Ls);let t=[0,-Pi.z,Pi.y,0,-Li.z,Li.y,0,-ts.z,ts.y,Pi.z,0,-Pi.x,Li.z,0,-Li.x,ts.z,0,-ts.x,-Pi.y,Pi.x,0,-Li.y,Li.x,0,-ts.y,ts.x,0];return!Ec(t,Is,Ps,Ls,Na)||(t=[1,0,0,0,1,0,0,0,1],!Ec(t,Is,Ps,Ls,Na))?!1:(Ua.crossVectors(Pi,Li),t=[Ua.x,Ua.y,Ua.z],Ec(t,Is,Ps,Ls,Na))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Bn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Bn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(di[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),di[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),di[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),di[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),di[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),di[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),di[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),di[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(di),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},di=[new z,new z,new z,new z,new z,new z,new z,new z],Bn=new z,Da=new Ni,Is=new z,Ps=new z,Ls=new z,Pi=new z,Li=new z,ts=new z,yr=new z,Na=new z,Ua=new z,ns=new z;function Ec(n,e,t,i,s){for(let r=0,a=n.length-3;r<=a;r+=3){ns.fromArray(n,r);let o=s.x*Math.abs(ns.x)+s.y*Math.abs(ns.y)+s.z*Math.abs(ns.z),l=e.dot(ns),c=t.dot(ns),u=i.dot(ns);if(Math.max(-Math.max(l,c,u),Math.min(l,c,u))>o)return!1}return!0}var Ct=new z,Fa=new We,Rp=0,kn=class extends ei{constructor(e,t,i=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Rp++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=dh,this.updateRanges=[],this.gpuType=Wn,this.version=0,this._normalizationScale=e!==void 0?El(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[i+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)Fa.fromBufferAttribute(this,t),Fa.applyMatrix3(e),this.setXY(t,Fa.x,Fa.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)Ct.fromBufferAttribute(this,t),Ct.applyMatrix3(e),this.setXYZ(t,Ct.x,Ct.y,Ct.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)Ct.fromBufferAttribute(this,t),Ct.applyMatrix4(e),this.setXYZ(t,Ct.x,Ct.y,Ct.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)Ct.fromBufferAttribute(this,t),Ct.applyNormalMatrix(e),this.setXYZ(t,Ct.x,Ct.y,Ct.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)Ct.fromBufferAttribute(this,t),Ct.transformDirection(e),this.setXYZ(t,Ct.x,Ct.y,Ct.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=this._denormalize(i)),i}setComponent(e,t,i){return this.normalized&&(i=this._normalize(i)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Lf(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):Df(e,this.array)}};var Or=class extends kn{constructor(e,t,i){super(new Uint16Array(e),t,i)}};var Br=class extends kn{constructor(e,t,i){super(new Uint32Array(e),t,i)}};var pt=class extends kn{constructor(e,t,i){super(new Float32Array(e),t,i)}},Cp=new Ni,vr=new z,Ac=new z,Ui=class{constructor(e=new z,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let i=this.center;t!==void 0?i.copy(t):Cp.setFromPoints(e).getCenter(i);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,i.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;vr.subVectors(e,this.center);let t=vr.lengthSq();if(t>this.radius*this.radius){let i=Math.sqrt(t),s=(i-this.radius)*.5;this.center.addScaledVector(vr,s/i),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Ac.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(vr.copy(e.center).add(Ac)),this.expandByPoint(vr.copy(e.center).sub(Ac))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Ip=0,bn=new ct,Rc=new At,Ds=new z,cn=new Ni,Mr=new Ni,Ot=new z,zt=class n extends ei{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Ip++}),this.uuid=ds(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(mp(e)?Br:Or)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new He().getNormalMatrix(e);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return bn.makeRotationFromQuaternion(e),this.applyMatrix4(bn),this}rotateX(e){return bn.makeRotationX(e),this.applyMatrix4(bn),this}rotateY(e){return bn.makeRotationY(e),this.applyMatrix4(bn),this}rotateZ(e){return bn.makeRotationZ(e),this.applyMatrix4(bn),this}translate(e,t,i){return bn.makeTranslation(e,t,i),this.applyMatrix4(bn),this}scale(e,t,i){return bn.makeScale(e,t,i),this.applyMatrix4(bn),this}lookAt(e){return Rc.lookAt(e),Rc.updateMatrix(),this.applyMatrix4(Rc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ds).negate(),this.translate(Ds.x,Ds.y,Ds.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let i=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new pt(i,3))}else{let i=Math.min(e.length,t.count);for(let s=0;s<i;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&Be("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ni);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){ke("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new z(-1/0,-1/0,-1/0),new z(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,s=t.length;i<s;i++){let r=t[i];cn.setFromBufferAttribute(r),this.morphTargetsRelative?(Ot.addVectors(this.boundingBox.min,cn.min),this.boundingBox.expandByPoint(Ot),Ot.addVectors(this.boundingBox.max,cn.max),this.boundingBox.expandByPoint(Ot)):(this.boundingBox.expandByPoint(cn.min),this.boundingBox.expandByPoint(cn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&ke('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ui);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){ke("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new z,1/0);return}if(e){let i=this.boundingSphere.center;if(cn.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];Mr.setFromBufferAttribute(o),this.morphTargetsRelative?(Ot.addVectors(cn.min,Mr.min),cn.expandByPoint(Ot),Ot.addVectors(cn.max,Mr.max),cn.expandByPoint(Ot)):(cn.expandByPoint(Mr.min),cn.expandByPoint(Mr.max))}cn.getCenter(i);let s=0;for(let r=0,a=e.count;r<a;r++)Ot.fromBufferAttribute(e,r),s=Math.max(s,i.distanceToSquared(Ot));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],l=this.morphTargetsRelative;for(let c=0,u=o.count;c<u;c++)Ot.fromBufferAttribute(o,c),l&&(Ds.fromBufferAttribute(e,c),Ot.add(Ds)),s=Math.max(s,i.distanceToSquared(Ot))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&ke('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){ke("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=t.position,s=t.normal,r=t.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==i.count)&&(a=new kn(new Float32Array(4*i.count),4),this.setAttribute("tangent",a));let o=[],l=[],c=new Uint8Array(i.count);for(let B=0;B<i.count;B++)o[B]=new z,l[B]=new z;let u=new z,d=new z,f=new z,p=new We,x=new We,M=new We,g=new z,m=new z;function b(B,N,O){c[B]=c[N]=c[O]=1,u.fromBufferAttribute(i,B),d.fromBufferAttribute(i,N),f.fromBufferAttribute(i,O),p.fromBufferAttribute(r,B),x.fromBufferAttribute(r,N),M.fromBufferAttribute(r,O),d.sub(u),f.sub(u),x.sub(p),M.sub(p);let k=1/(x.x*M.y-M.x*x.y);isFinite(k)&&(g.copy(d).multiplyScalar(M.y).addScaledVector(f,-x.y).multiplyScalar(k),m.copy(f).multiplyScalar(x.x).addScaledVector(d,-M.x).multiplyScalar(k),o[B].add(g),o[N].add(g),o[O].add(g),l[B].add(m),l[N].add(m),l[O].add(m))}let C=this.groups;C.length===0&&(C=[{start:0,count:e.count}]);for(let B=0,N=C.length;B<N;++B){let O=C[B],k=O.start,Z=O.count;for(let L=k,J=k+Z;L<J;L+=3)b(e.getX(L+0),e.getX(L+1),e.getX(L+2))}let w=new z,R=new z,A=new z,_=new z;function S(B){A.fromBufferAttribute(s,B),_.copy(A);let N=o[B];w.copy(N),w.sub(A.multiplyScalar(A.dot(N))).normalize(),R.crossVectors(_,N);let k=R.dot(l[B])<0?-1:1;a.setXYZW(B,w.x,w.y,w.z,k)}for(let B=0,N=i.count;B<N;++B)c[B]&&S(B);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==t.count)i=new kn(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let f=0,p=i.count;f<p;f++)i.setXYZ(f,0,0,0);let s=new z,r=new z,a=new z,o=new z,l=new z,c=new z,u=new z,d=new z;if(e)for(let f=0,p=e.count;f<p;f+=3){let x=e.getX(f+0),M=e.getX(f+1),g=e.getX(f+2);s.fromBufferAttribute(t,x),r.fromBufferAttribute(t,M),a.fromBufferAttribute(t,g),u.subVectors(a,r),d.subVectors(s,r),u.cross(d),o.fromBufferAttribute(i,x),l.fromBufferAttribute(i,M),c.fromBufferAttribute(i,g),o.add(u),l.add(u),c.add(u),i.setXYZ(x,o.x,o.y,o.z),i.setXYZ(M,l.x,l.y,l.z),i.setXYZ(g,c.x,c.y,c.z)}else for(let f=0,p=t.count;f<p;f+=3)s.fromBufferAttribute(t,f+0),r.fromBufferAttribute(t,f+1),a.fromBufferAttribute(t,f+2),u.subVectors(a,r),d.subVectors(s,r),u.cross(d),i.setXYZ(f+0,u.x,u.y,u.z),i.setXYZ(f+1,u.x,u.y,u.z),i.setXYZ(f+2,u.x,u.y,u.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)Ot.fromBufferAttribute(e,t),Ot.normalize(),e.setXYZ(t,Ot.x,Ot.y,Ot.z)}toNonIndexed(){function e(o,l){let c=o.array,u=o.itemSize,d=o.normalized,f=new c.constructor(l.length*u),p=0,x=0;for(let M=0,g=l.length;M<g;M++){o.isInterleavedBufferAttribute?p=l[M]*o.data.stride+o.offset:p=l[M]*u;for(let m=0;m<u;m++)f[x++]=c[p++]}return new kn(f,u,d)}if(this.index===null)return Be("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new n,i=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=e(l,i);t.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let u=0,d=c.length;u<d;u++){let f=c[u],p=e(f,i);l.push(p)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let i=this.attributes;for(let l in i){let c=i[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],u=[];for(let d=0,f=c.length;d<f;d++){let p=c[d];u.push(p.toJSON(e.data))}u.length>0&&(s[l]=u,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let i=e.index;i!==null&&this.setIndex(i.clone());let s=e.attributes;for(let c in s){let u=s[c];this.setAttribute(c,u.clone(t))}let r=e.morphAttributes;for(let c in r){let u=[],d=r[c];for(let f=0,p=d.length;f<p;f++)u.push(d[f].clone(t));this.morphAttributes[c]=u}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let c=0,u=a.length;c<u;c++){let d=a[c];this.addGroup(d.start,d.count,d.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},_o=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=dh,this.updateRanges=[],this.version=0,this.uuid=ds()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,i){e*=this.stride,i*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[i+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Pu(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let i=new this.array.constructor(e.arrayBuffers[t]),s=new this.constructor(i,this.stride);return s.setUsage(this.usage),s}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Pu(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let i={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return i.usage=this.usage,i}};function Pu(n){return n.buffer._uuid===void 0&&(n.buffer._uuid=ds()),n.byteOffset===0&&n.byteLength===n.buffer.byteLength?n.buffer._uuid:n.buffer._uuid+":"+n.byteOffset+":"+n.byteLength}var Kt=new z,zr=class n{constructor(e,t,i,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=i,this.normalized=s,this._normalizationScale=e!==void 0?El(e.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,i=this.data.count;t<i;t++)Kt.fromBufferAttribute(this,t),Kt.applyMatrix4(e),this.setXYZ(t,Kt.x,Kt.y,Kt.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)Kt.fromBufferAttribute(this,t),Kt.applyNormalMatrix(e),this.setXYZ(t,Kt.x,Kt.y,Kt.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)Kt.fromBufferAttribute(this,t),Kt.transformDirection(e),this.setXYZ(t,Kt.x,Kt.y,Kt.z);return this}getComponent(e,t){let i=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(i=this._denormalize(i)),i}setComponent(e,t,i){return this.normalized&&(i=this._normalize(i)),this.data.array[e*this.data.stride+this.offset+t]=i,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),i=this._normalize(i)),this.data.array[e+0]=t,this.data.array[e+1]=i,this}setXYZ(e,t,i,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s)),this.data.array[e+0]=t,this.data.array[e+1]=i,this.data.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=i,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){Pr("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let i=0;i<this.count;i++){let s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new kn(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new n(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){Pr("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let i=0;i<this.count;i++){let s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Lf(e,this.data.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):Df(e,this.data.array)}},Cc=new z,Pp=new z,Lp=new He,zn=class{constructor(e=new z(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,s){return this.normal.set(e,t,i),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){let s=Cc.subVectors(i,t).cross(Pp.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,i=!0){let s=e.delta(Cc),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/r;return i===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(s,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let i=t||Lp.getNormalMatrix(e),s=this.coplanarPoint(Cc).applyMatrix4(e),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},Dp=0,Gn=class extends ei{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Dp++}),this.uuid=ds(),this.name="",this.type="Material",this.blending=Hi,this.side=ki,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Zc,this.blendDst=Jc,this.blendEquation=hs,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new ze(0,0,0),this.blendAlpha=0,this.depthFunc=Gs,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Mf,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=so,this.stencilZFail=so,this.stencilZPass=so,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let i=e[t];if(i===void 0){Be(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Be(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector2&&i&&i.isVector2||s&&s.isEuler&&i&&i.isEuler||s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new ze().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(i=>new zn().fromJSON(i))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let i=e.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new We().fromArray(i)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new We().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,i=null;if(t!==null){let s=t.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=t[r].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},Zs=class extends Gn{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new ze(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Ns,br=new z,Us=new z,Fs=new z,Os=new We,Sr=new We,Uf=new ct,Oa=new z,wr=new z,Ba=new z,Lu=new We,Ic=new We,Du=new We,kr=class extends At{constructor(e=new Zs){if(super(),this.isSprite=!0,this.type="Sprite",Ns===void 0){Ns=new zt;let t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),i=new _o(t,5);Ns.setIndex([0,1,2,0,2,3]),Ns.setAttribute("position",new zr(i,3,0,!1)),Ns.setAttribute("uv",new zr(i,2,3,!1))}this.geometry=Ns,this.material=e,this.center=new We(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&ke('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Us.setFromMatrixScale(this.matrixWorld),Uf.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),Fs.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Us.multiplyScalar(-Fs.z);let i=this.material.rotation,s,r;i!==0&&(r=Math.cos(i),s=Math.sin(i));let a=this.center;za(Oa.set(-.5,-.5,0),Fs,a,Us,s,r),za(wr.set(.5,-.5,0),Fs,a,Us,s,r),za(Ba.set(.5,.5,0),Fs,a,Us,s,r),Lu.set(0,0),Ic.set(1,0),Du.set(1,1);let o=e.ray.intersectTriangle(Oa,wr,Ba,!1,br);if(o===null&&(za(wr.set(-.5,.5,0),Fs,a,Us,s,r),Ic.set(0,1),o=e.ray.intersectTriangle(Oa,Ba,wr,!1,br),o===null))return;let l=e.ray.origin.distanceTo(br);l<e.near||l>e.far||t.push({distance:l,point:br.clone(),uv:mi.getInterpolation(br,Oa,wr,Ba,Lu,Ic,Du,new We),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}toJSON(e){let t=super.toJSON(e);return t.object.center=this.center.toArray(),t}};function za(n,e,t,i,s,r){Os.subVectors(n,t).addScalar(.5).multiply(i),s!==void 0?(Sr.x=r*Os.x-s*Os.y,Sr.y=s*Os.x+r*Os.y):Sr.copy(Os),n.copy(e),n.x+=Sr.x,n.y+=Sr.y,n.applyMatrix4(Uf)}var pi=new z,Pc=new z,ka=new z,Ha=new z,Js=class{constructor(e=new z,t=new z(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,pi)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=pi.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(pi.copy(this.origin).addScaledVector(this.direction,t),pi.distanceToSquared(e))}distanceSqToSegment(e,t,i,s){Pc.copy(e).add(t).multiplyScalar(.5),ka.copy(t).sub(e).normalize(),Ha.copy(this.origin).sub(Pc);let r=e.distanceTo(t)*.5,a=-this.direction.dot(ka),o=Ha.dot(this.direction),l=-Ha.dot(ka),c=Ha.lengthSq(),u=Math.abs(1-a*a),d,f,p,x;if(u>0)if(d=a*l-o,f=a*o-l,x=r*u,d>=0)if(f>=-x)if(f<=x){let M=1/u;d*=M,f*=M,p=d*(d+a*f+2*o)+f*(a*d+f+2*l)+c}else f=r,d=Math.max(0,-(a*f+o)),p=-d*d+f*(f+2*l)+c;else f=-r,d=Math.max(0,-(a*f+o)),p=-d*d+f*(f+2*l)+c;else f<=-x?(d=Math.max(0,-(-a*r+o)),f=d>0?-r:Math.min(Math.max(-r,-l),r),p=-d*d+f*(f+2*l)+c):f<=x?(d=0,f=Math.min(Math.max(-r,-l),r),p=f*(f+2*l)+c):(d=Math.max(0,-(a*r+o)),f=d>0?r:Math.min(Math.max(-r,-l),r),p=-d*d+f*(f+2*l)+c);else f=a>0?-r:r,d=Math.max(0,-(a*f+o)),p=-d*d+f*(f+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,d),s&&s.copy(Pc).addScaledVector(ka,f),p}intersectSphere(e,t){if(e.radius<0)return null;pi.subVectors(e.center,this.origin);let i=pi.dot(this.direction),s=pi.dot(pi)-i*i,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){let i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,s,r,a,o,l,c=1/this.direction.x,u=1/this.direction.y,d=1/this.direction.z,f=this.origin;return c>=0?(i=(e.min.x-f.x)*c,s=(e.max.x-f.x)*c):(i=(e.max.x-f.x)*c,s=(e.min.x-f.x)*c),u>=0?(r=(e.min.y-f.y)*u,a=(e.max.y-f.y)*u):(r=(e.max.y-f.y)*u,a=(e.min.y-f.y)*u),i>a||r>s||((r>i||isNaN(i))&&(i=r),(a<s||isNaN(s))&&(s=a),d>=0?(o=(e.min.z-f.z)*d,l=(e.max.z-f.z)*d):(o=(e.max.z-f.z)*d,l=(e.min.z-f.z)*d),i>l||o>s)||((o>i||i!==i)&&(i=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(i>=0?i:s,t)}intersectsBox(e){return this.intersectBox(e,pi)!==null}intersectTriangle(e,t,i,s,r){let a=this.origin,o=this.direction,l=o.x,c=o.y,u=o.z,d=e.x-a.x,f=e.y-a.y,p=e.z-a.z,x=t.x-a.x,M=t.y-a.y,g=t.z-a.z,m=i.x-a.x,b=i.y-a.y,C=i.z-a.z,w=Math.abs(l),R=Math.abs(c),A=Math.abs(u),_,S,B,N,O,k,Z,L,J,$,K,se;if(w>=R&&w>=A?(B=l,k=d,J=x,se=m,l>=0?(_=c,S=u,N=f,O=p,Z=M,L=g,$=b,K=C):(_=u,S=c,N=p,O=f,Z=g,L=M,$=C,K=b)):R>=A?(B=c,k=f,J=M,se=b,c>=0?(_=u,S=l,N=p,O=d,Z=g,L=x,$=C,K=m):(_=l,S=u,N=d,O=p,Z=x,L=g,$=m,K=C)):(B=u,k=p,J=g,se=C,u>=0?(_=l,S=c,N=d,O=f,Z=x,L=M,$=m,K=b):(_=c,S=l,N=f,O=d,Z=M,L=x,$=b,K=m)),B===0)return null;let q=_/B,E=S/B,P=1/B,U=N-q*k,X=O-E*k,W=Z-q*J,Q=L-E*J,oe=$-q*se,Te=K-E*se,he=oe*Q-Te*W,le=U*Te-X*oe,Ae=W*X-Q*U;if(s){if(he<0||le<0||Ae<0)return null}else if((he<0||le<0||Ae<0)&&(he>0||le>0||Ae>0))return null;let me=he+le+Ae;if(me===0)return null;let Oe=P*(he*k+le*J+Ae*se);return(me>0?Oe<0:Oe>0)?null:this.at(Oe/me,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},_i=class extends Gn{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new ze(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Hn,this.combine=zo,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Nu=new ct,is=new Js,Ga=new Ui,Uu=new z,Va=new z,Wa=new z,Xa=new z,Lc=new z,qa=new z,Fu=new z,Ya=new z,mt=class extends At{constructor(e=new zt,t=new _i){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){let i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,a=i.morphTargetsRelative;t.fromBufferAttribute(s,e);let o=this.morphTargetInfluences;if(r&&o){qa.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let u=o[l],d=r[l];u!==0&&(Lc.fromBufferAttribute(d,e),a?qa.addScaledVector(Lc,u):qa.addScaledVector(Lc.sub(t),u))}t.add(qa)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Ga.copy(i.boundingSphere),Ga.applyMatrix4(r),is.copy(e.ray).recast(e.near),!(Ga.containsPoint(is.origin)===!1&&(is.intersectSphere(Ga,Uu)===null||is.origin.distanceToSquared(Uu)>(e.far-e.near)**2))&&(Nu.copy(r).invert(),is.copy(e.ray).applyMatrix4(Nu),!(i.boundingBox!==null&&is.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,is)))}_computeIntersections(e,t,i){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,u=r.attributes.uv1,d=r.attributes.normal,f=r.groups,p=r.drawRange;if(o!==null)if(Array.isArray(a))for(let x=0,M=f.length;x<M;x++){let g=f[x],m=a[g.materialIndex],b=Math.max(g.start,p.start),C=Math.min(o.count,Math.min(g.start+g.count,p.start+p.count));for(let w=b,R=C;w<R;w+=3){let A=o.getX(w),_=o.getX(w+1),S=o.getX(w+2);s=Za(this,m,e,i,c,u,d,A,_,S),s&&(s.faceIndex=Math.floor(w/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{let x=Math.max(0,p.start),M=Math.min(o.count,p.start+p.count);for(let g=x,m=M;g<m;g+=3){let b=o.getX(g),C=o.getX(g+1),w=o.getX(g+2);s=Za(this,a,e,i,c,u,d,b,C,w),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let x=0,M=f.length;x<M;x++){let g=f[x],m=a[g.materialIndex],b=Math.max(g.start,p.start),C=Math.min(l.count,Math.min(g.start+g.count,p.start+p.count));for(let w=b,R=C;w<R;w+=3){let A=w,_=w+1,S=w+2;s=Za(this,m,e,i,c,u,d,A,_,S),s&&(s.faceIndex=Math.floor(w/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{let x=Math.max(0,p.start),M=Math.min(l.count,p.start+p.count);for(let g=x,m=M;g<m;g+=3){let b=g,C=g+1,w=g+2;s=Za(this,a,e,i,c,u,d,b,C,w),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}}};function Np(n,e,t,i,s,r,a,o){let l;if(e.side===en?l=i.intersectTriangle(a,r,s,!0,o):l=i.intersectTriangle(s,r,a,e.side===ki,o),l===null)return null;Ya.copy(o),Ya.applyMatrix4(n.matrixWorld);let c=t.ray.origin.distanceTo(Ya);return c<t.near||c>t.far?null:{distance:c,point:Ya.clone(),object:n}}function Za(n,e,t,i,s,r,a,o,l,c){n.getVertexPosition(o,Va),n.getVertexPosition(l,Wa),n.getVertexPosition(c,Xa);let u=Np(n,e,t,i,Va,Wa,Xa,Fu);if(u){let d=new z;mi.getBarycoord(Fu,Va,Wa,Xa,d),s&&(u.uv=mi.getInterpolatedAttribute(s,o,l,c,d,new We)),r&&(u.uv1=mi.getInterpolatedAttribute(r,o,l,c,d,new We)),a&&(u.normal=mi.getInterpolatedAttribute(a,o,l,c,d,new z),u.normal.dot(i.direction)>0&&u.normal.multiplyScalar(-1));let f={a:o,b:l,c,normal:new z,materialIndex:0};mi.getNormal(Va,Wa,Xa,f.normal),u.face=f,u.barycoord=d}return u}var yo=class extends Qt{constructor(e=null,t=1,i=1,s,r,a,o,l,c=Bt,u=Bt,d,f){super(null,a,o,l,c,u,s,r,d,f),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var ss=new Ui,Up=new We(.5,.5),Ja=new z,Fi=class{constructor(e=new zn,t=new zn,i=new zn,s=new zn,r=new zn,a=new zn){this.planes=[e,t,i,s,r,a]}set(e,t,i,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(i),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=Sn,i=!1){let s=this.planes,r=e.elements,a=r[0],o=r[1],l=r[2],c=r[3],u=r[4],d=r[5],f=r[6],p=r[7],x=r[8],M=r[9],g=r[10],m=r[11],b=r[12],C=r[13],w=r[14],R=r[15];if(s[0].setComponents(c-a,p-u,m-x,R-b).normalize(),s[1].setComponents(c+a,p+u,m+x,R+b).normalize(),s[2].setComponents(c+o,p+d,m+M,R+C).normalize(),s[3].setComponents(c-o,p-d,m-M,R-C).normalize(),i)s[4].setComponents(l,f,g,w).normalize(),s[5].setComponents(c-l,p-f,m-g,R-w).normalize();else if(s[4].setComponents(c-l,p-f,m-g,R-w).normalize(),t===Sn)s[5].setComponents(c+l,p+f,m+g,R+w).normalize();else if(t===Ws)s[5].setComponents(l,f,g,w).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),ss.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),ss.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(ss)}intersectsSprite(e){ss.center.set(0,0,0);let t=Up.distanceTo(e.center);return ss.radius=.7071067811865476+t,ss.applyMatrix4(e.matrixWorld),this.intersectsSphere(ss)}intersectsSphere(e){let t=this.planes,i=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let i=0;i<6;i++){let s=t[i];if(Ja.x=s.normal.x>0?e.max.x:e.min.x,Ja.y=s.normal.y>0?e.max.y:e.min.y,Ja.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(Ja)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Ou=new ct,vo=class n{constructor(){this.coordinateSystem=Sn,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,i=this._frustums;for(let s=0;s<t.length;s++){let r=t[s];Ou.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),i[s]===void 0&&(i[s]=new Fi),i[s].setFromProjectionMatrix(Ou,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,i=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new Fi),t[s].copy(i[s]);return this._count=e._count,this}clone(){return new n().copy(this)}};var Ks=class extends Gn{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new ze(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Mo=new z,bo=new z,Bu=new ct,Tr=new Js,Ka=new Ui,Dc=new z,zu=new z,Hr=class extends At{constructor(e=new zt,t=new Ks){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,i=[0];for(let s=1,r=t.count;s<r;s++)Mo.fromBufferAttribute(t,s-1),bo.fromBufferAttribute(t,s),i[s]=i[s-1],i[s]+=Mo.distanceTo(bo);e.setAttribute("lineDistance",new pt(i,1))}else Be("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let i=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),Ka.copy(i.boundingSphere),Ka.applyMatrix4(s),Ka.radius+=r,e.ray.intersectsSphere(Ka)===!1)return;Bu.copy(s).invert(),Tr.copy(e.ray).applyMatrix4(Bu);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,u=i.index,f=i.attributes.position;if(u!==null){let p=Math.max(0,a.start),x=Math.min(u.count,a.start+a.count);for(let M=p,g=x-1;M<g;M+=c){let m=u.getX(M),b=u.getX(M+1),C=$a(this,e,Tr,l,m,b,M);C&&t.push(C)}if(this.isLineLoop){let M=u.getX(x-1),g=u.getX(p),m=$a(this,e,Tr,l,M,g,x-1);m&&t.push(m)}}else{let p=Math.max(0,a.start),x=Math.min(f.count,a.start+a.count);for(let M=p,g=x-1;M<g;M+=c){let m=$a(this,e,Tr,l,M,M+1,M);m&&t.push(m)}if(this.isLineLoop){let M=$a(this,e,Tr,l,x-1,p,x-1);M&&t.push(M)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function $a(n,e,t,i,s,r,a){let o=n.geometry.attributes.position;if(Mo.fromBufferAttribute(o,s),bo.fromBufferAttribute(o,r),t.distanceSqToSegment(Mo,bo,Dc,zu)>i)return;Dc.applyMatrix4(n.matrixWorld);let c=e.ray.origin.distanceTo(Dc);if(!(c<e.near||c>e.far))return{distance:c,point:zu.clone().applyMatrix4(n.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:n}}var $s=class extends Gn{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new ze(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},ku=new ct,zc=new Js,ja=new Ui,Qa=new z,Gr=class extends At{constructor(e=new zt,t=new $s){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let i=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),ja.copy(i.boundingSphere),ja.applyMatrix4(s),ja.radius+=r,e.ray.intersectsSphere(ja)===!1)return;ku.copy(s).invert(),zc.copy(e.ray).applyMatrix4(ku);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=i.index,d=i.attributes.position;if(c!==null){let f=Math.max(0,a.start),p=Math.min(c.count,a.start+a.count);for(let x=f,M=p;x<M;x++){let g=c.getX(x);Qa.fromBufferAttribute(d,g),Hu(Qa,g,l,s,e,t,this)}}else{let f=Math.max(0,a.start),p=Math.min(d.count,a.start+a.count);for(let x=f,M=p;x<M;x++)Qa.fromBufferAttribute(d,x),Hu(Qa,x,l,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Hu(n,e,t,i,s,r,a){let o=zc.distanceSqToPoint(n);if(o<t){let l=new z;zc.closestPointToPoint(n,l),l.applyMatrix4(i);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}var Vr=class extends Qt{constructor(e=[],t=us,i,s,r,a,o,l,c,u){super(e,t,i,s,r,a,o,l,c,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},rs=class extends Qt{constructor(e,t,i,s,r,a,o,l,c){super(e,t,i,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var yi=class extends Qt{constructor(e,t,i=Vn,s,r,a,o=Bt,l=Bt,c,u=xi,d=1){if(u!==xi&&u!==Mi)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let f={width:e,height:t,depth:d};super(f,s,r,a,o,l,u,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new qs(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},Wr=class extends yi{constructor(e,t=Vn,i=us,s,r,a=Bt,o=Bt,l,c=xi){let u={width:e,height:e,depth:1},d=[u,u,u,u,u,u];super(e,e,t,i,s,r,a,o,l,c),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Xr=class extends Qt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},rn=class n extends zt{constructor(e=1,t=1,i=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],u=[],d=[],f=0,p=0;x("z","y","x",-1,-1,i,t,e,a,r,0),x("z","y","x",1,-1,i,t,-e,a,r,1),x("x","z","y",1,1,e,i,t,s,a,2),x("x","z","y",1,-1,e,i,-t,s,a,3),x("x","y","z",1,-1,e,t,i,s,r,4),x("x","y","z",-1,-1,e,t,-i,s,r,5),this.setIndex(l),this.setAttribute("position",new pt(c,3)),this.setAttribute("normal",new pt(u,3)),this.setAttribute("uv",new pt(d,2));function x(M,g,m,b,C,w,R,A,_,S,B){let N=w/_,O=R/S,k=w/2,Z=R/2,L=A/2,J=_+1,$=S+1,K=0,se=0,q=new z;for(let E=0;E<$;E++){let P=E*O-Z;for(let U=0;U<J;U++){let X=U*N-k;q[M]=X*b,q[g]=P*C,q[m]=L,c.push(q.x,q.y,q.z),q[M]=0,q[g]=0,q[m]=A>0?1:-1,u.push(q.x,q.y,q.z),d.push(U/_),d.push(1-E/S),K+=1}}for(let E=0;E<S;E++)for(let P=0;P<_;P++){let U=f+P+J*E,X=f+P+J*(E+1),W=f+(P+1)+J*(E+1),Q=f+(P+1)+J*E;l.push(U,X,Q),l.push(X,W,Q),se+=6}o.addGroup(p,se,B),p+=se,f+=K}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};var Tn=class n extends zt{constructor(e=1,t=1,i=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let u=[],d=[],f=[],p=[],x=0,M=[],g=i/2,m=0;b(),a===!1&&(e>0&&C(!0),t>0&&C(!1)),this.setIndex(u),this.setAttribute("position",new pt(d,3)),this.setAttribute("normal",new pt(f,3)),this.setAttribute("uv",new pt(p,2));function b(){let w=new z,R=new z,A=0,_=(t-e)/i;for(let S=0;S<=r;S++){let B=[],N=S/r,O=N*(t-e)+e;for(let k=0;k<=s;k++){let Z=k/s,L=Z*l+o,J=Math.sin(L),$=Math.cos(L);R.x=O*J,R.y=-N*i+g,R.z=O*$,d.push(R.x,R.y,R.z),w.set(J,_,$).normalize(),f.push(w.x,w.y,w.z),p.push(Z,1-N),B.push(x++)}M.push(B)}for(let S=0;S<s;S++)for(let B=0;B<r;B++){let N=M[B][S],O=M[B+1][S],k=M[B+1][S+1],Z=M[B][S+1];(e>0||B!==0)&&(u.push(N,O,Z),A+=3),(t>0||B!==r-1)&&(u.push(O,k,Z),A+=3)}c.addGroup(m,A,0),m+=A}function C(w){let R=x,A=new We,_=new z,S=0,B=w===!0?e:t,N=w===!0?1:-1;for(let k=1;k<=s;k++)d.push(0,g*N,0),f.push(0,N,0),p.push(.5,.5),x++;let O=x;for(let k=0;k<=s;k++){let L=k/s*l+o,J=Math.cos(L),$=Math.sin(L);_.x=B*$,_.y=g*N,_.z=B*J,d.push(_.x,_.y,_.z),f.push(0,N,0),A.x=J*.5+.5,A.y=$*.5*N+.5,p.push(A.x,A.y),x++}for(let k=0;k<s;k++){let Z=R+k,L=O+k;w===!0?u.push(L,L+1,Z):u.push(L+1,L,Z),S+=3}c.addGroup(m,S,w===!0?1:2),m+=S}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},js=class n extends Tn{constructor(e=1,t=1,i=32,s=1,r=!1,a=0,o=Math.PI*2){super(0,e,t,i,s,r,a,o),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:i,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(e){return new n(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var as=class n extends zt{constructor(e=1,t=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:s};let r=e/2,a=t/2,o=Math.floor(i),l=Math.floor(s),c=o+1,u=l+1,d=e/o,f=t/l,p=[],x=[],M=[],g=[];for(let m=0;m<u;m++){let b=m*f-a;for(let C=0;C<c;C++){let w=C*d-r;x.push(w,-b,0),M.push(0,0,1),g.push(C/o),g.push(1-m/l)}}for(let m=0;m<l;m++)for(let b=0;b<o;b++){let C=b+c*m,w=b+c*(m+1),R=b+1+c*(m+1),A=b+1+c*m;p.push(C,w,A),p.push(w,R,A)}this.setIndex(p),this.setAttribute("position",new pt(x,3)),this.setAttribute("normal",new pt(M,3)),this.setAttribute("uv",new pt(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.widthSegments,e.heightSegments)}};var os=class n extends zt{constructor(e=1,t=32,i=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:i,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),i=Math.max(2,Math.floor(i));let l=Math.min(a+o,Math.PI),c=0,u=[],d=new z,f=new z,p=[],x=[],M=[],g=[];for(let m=0;m<=i;m++){let b=[],C=m/i,w=a+C*o,R=e*Math.cos(w),A=Math.sqrt(e*e-R*R),_=0;m===0&&a===0?_=.5/t:m===i&&l===Math.PI&&(_=-.5/t);for(let S=0;S<=t;S++){let B=S/t,N=s+B*r;d.x=-A*Math.cos(N),d.y=R,d.z=A*Math.sin(N),x.push(d.x,d.y,d.z),f.copy(d).normalize(),M.push(f.x,f.y,f.z),g.push(B+_,1-C),b.push(c++)}u.push(b)}for(let m=0;m<i;m++)for(let b=0;b<t;b++){let C=u[m][b+1],w=u[m][b],R=u[m+1][b],A=u[m+1][b+1];(m!==0||a>0)&&p.push(C,w,A),(m!==i-1||l<Math.PI)&&p.push(w,R,A)}this.setIndex(p),this.setAttribute("position",new pt(x,3)),this.setAttribute("normal",new pt(M,3)),this.setAttribute("uv",new pt(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};function ps(n){let e={};for(let t in n){e[t]={};for(let i in n[t]){let s=n[t][i];if(Gu(s))s.isRenderTargetTexture?(Be("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=s.clone();else if(Array.isArray(s))if(Gu(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();e[t][i]=r}else e[t][i]=s.slice();else e[t][i]=s}}return e}function Zt(n){let e={};for(let t=0;t<n.length;t++){let i=ps(n[t]);for(let s in i)e[s]=i[s]}return e}function Gu(n){return n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)}function Fp(n){let e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function mh(n){let e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:je.workingColorSpace}var Ff={clone:ps,merge:Zt},Op=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Bp=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,ti=class extends Gn{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Op,this.fragmentShader=Bp,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=ps(e.uniforms),this.uniformsGroups=Fp(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let i in e.uniforms){let s=e.uniforms[i];switch(this.uniforms[i]={},s.type){case"t":this.uniforms[i].value=t[s.value]||null;break;case"c":this.uniforms[i].value=new ze().setHex(s.value);break;case"v2":this.uniforms[i].value=new We().fromArray(s.value);break;case"v3":this.uniforms[i].value=new z().fromArray(s.value);break;case"v4":this.uniforms[i].value=new bt().fromArray(s.value);break;case"m3":this.uniforms[i].value=new He().fromArray(s.value);break;case"m4":this.uniforms[i].value=new ct().fromArray(s.value);break;default:this.uniforms[i].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let i in e.extensions)this.extensions[i]=e.extensions[i];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},So=class extends ti{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}};var En=class extends Gn{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new ze(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new ze(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Tl,this.normalScale=new We(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Hn,this.combine=zo,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},wo=class extends Gn{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=yf,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},To=class extends Gn{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Bs(n,e){return!n||n.constructor===e?n:typeof e.BYTES_PER_ELEMENT=="number"?new e(n):Array.prototype.slice.call(n)}function eo(n){return n!==void 0&&n.inTangents!==void 0&&n.outTangents!==void 0}var Oi=class{constructor(e,t,i,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(i),this.sampleValues=t,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,i=this._cachedIndex,s=t[i],r=t[i-1];n:{e:{let a;t:{i:if(!(e<s)){for(let o=i+2;;){if(s===void 0){if(e<r)break i;return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===o)break;if(r=s,s=t[++i],e<s)break e}a=t.length;break t}if(!(e>=r)){let o=t[1];e<o&&(i=2,r=o);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(s=r,r=t[--i-1],e>=r)break e}a=i,i=0;break t}break n}for(;i<a;){let o=i+a>>>1;e<t[o]?a=o:i=o+1}if(s=t[i],r=t[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=i[r+a];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Eo=class extends Oi{constructor(e,t,i,s){super(e,t,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Fc,endingEnd:Fc}}intervalChanged_(e,t,i){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case Oc:r=e,o=2*t-i;break;case Bc:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=i}if(l===void 0)switch(this.getSettings_().endingEnd){case Oc:a=e,l=2*i-t;break;case Bc:a=1,l=i+s[1]-s[0];break;default:a=e-1,l=t}let c=(i-t)*.5,u=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(l-i),this._offsetPrev=r*u,this._offsetNext=a*u}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,u=this._offsetPrev,d=this._offsetNext,f=this._weightPrev,p=this._weightNext,x=(i-t)/(s-t),M=x*x,g=M*x,m=-f*g+2*f*M-f*x,b=(1+f)*g+(-1.5-2*f)*M+(-.5+f)*x+1,C=(-1-p)*g+(1.5+p)*M+.5*x,w=p*g-p*M;for(let R=0;R!==o;++R)r[R]=m*a[u+R]+b*a[c+R]+C*a[l+R]+w*a[d+R];return r}},Ao=class extends Oi{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,u=(i-t)/(s-t),d=1-u;for(let f=0;f!==o;++f)r[f]=a[c+f]*d+a[l+f]*u;return r}},Ro=class extends Oi{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e){return this.copySampleValue_(e-1)}},Co=class extends Oi{interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,u=this.inTangents,d=this.outTangents;if(!u||!d){let x=(i-t)/(s-t),M=1-x;for(let g=0;g!==o;++g)r[g]=a[c+g]*M+a[l+g]*x;return r}let f=o*2,p=e-1;for(let x=0;x!==o;++x){let M=a[c+x],g=a[l+x],m=p*f+x*2,b=d[m],C=d[m+1],w=e*f+x*2,R=u[w],A=u[w+1],_=kp(i,t,b,R,s);r[x]=Of(_,M,C,A,g)}return r}};function Of(n,e,t,i,s){let r=1-n;return r*r*r*e+3*r*r*n*t+3*r*n*n*i+n*n*n*s}function zp(n,e,t,i,s){let r=1-n;return 3*r*r*(t-e)+6*r*n*(i-t)+3*n*n*(s-i)}function kp(n,e,t,i,s){let r=(n-e)/(s-e);for(let a=0;a<8;a++){let o=Of(r,e,t,i,s)-n;if(Math.abs(o)<1e-10)break;let l=zp(r,e,t,i,s);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-o/l))}return r}var fn=class{constructor(e,t,i,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Bs(t,this.TimeBufferType),this.values=Bs(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,i;if(t.toJSON!==this.toJSON)i=t.toJSON(e);else{i={name:e.name,times:Bs(e.times,Array),values:Bs(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(i.interpolation=s),eo(e.settings)&&(i.settings={inTangents:Bs(e.settings.inTangents,Array),outTangents:Bs(e.settings.outTangents,Array)})}return i.type=e.ValueTypeName,i}InterpolantFactoryMethodDiscrete(e){return new Ro(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Ao(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Eo(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Co(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case Ar:t=this.InterpolantFactoryMethodDiscrete;break;case po:t=this.InterpolantFactoryMethodLinear;break;case io:t=this.InterpolantFactoryMethodSmooth;break;case Uc:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return Be("KeyframeTrack:",i),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Ar;case this.InterpolantFactoryMethodLinear:return po;case this.InterpolantFactoryMethodSmooth:return io;case this.InterpolantFactoryMethodBezier:return Uc}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]+=e;eo(this.settings)&&(Vu(this.settings.inTangents,e),Vu(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]*=e;eo(this.settings)&&(Wu(this.settings.inTangents,e),Wu(this.settings.outTangents,e))}return this}trim(e,t){let i=this.times,s=i.length,r=0,a=s-1;for(;r!==s&&i[r]<e;)++r;for(;a!==-1&&i[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=i.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(ke("KeyframeTrack: Invalid value size in track.",this),e=!1);let i=this.times,s=this.values,r=i.length;r===0&&(ke("KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let l=i[o];if(typeof l=="number"&&isNaN(l)){ke("KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(a!==null&&a>l){ke("KeyframeTrack: Out of order keys.",this,o,l,a),e=!1;break}a=l}if(s!==void 0&&gp(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){ke("KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===io,r=e.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=e[o],u=e[o+1];if(c!==u&&(o!==1||c!==e[0]))if(s)l=!0;else{let d=o*i,f=d-i,p=d+i;for(let x=0;x!==i;++x){let M=t[d+x];if(M!==t[f+x]||M!==t[p+x]){l=!0;break}}}if(l){if(o!==a){e[a]=e[o];let d=o*i,f=a*i;for(let p=0;p!==i;++p)t[f+p]=t[d+p]}++a}}if(r>0){e[a]=e[r];for(let o=r*i,l=a*i,c=0;c!==i;++c)t[l+c]=t[o+c];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*i)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),i=this.constructor,s=new i(this.name,e,t);return s.createInterpolant=this.createInterpolant,eo(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function Vu(n,e){for(let t=0,i=n.length;t!==i;t+=2)n[t]+=e}function Wu(n,e){for(let t=0,i=n.length;t!==i;t+=2)n[t]*=e}fn.prototype.ValueTypeName="";fn.prototype.TimeBufferType=Float32Array;fn.prototype.ValueBufferType=Float32Array;fn.prototype.DefaultInterpolation=po;var Bi=class extends fn{constructor(e,t,i){super(e,t,i)}};Bi.prototype.ValueTypeName="bool";Bi.prototype.ValueBufferType=Array;Bi.prototype.DefaultInterpolation=Ar;Bi.prototype.InterpolantFactoryMethodLinear=void 0;Bi.prototype.InterpolantFactoryMethodSmooth=void 0;var Io=class extends fn{constructor(e,t,i,s){super(e,t,i,s)}};Io.prototype.ValueTypeName="color";var Po=class extends fn{constructor(e,t,i,s){super(e,t,i,s)}};Po.prototype.ValueTypeName="number";var Lo=class extends Oi{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(i-t)/(s-t),c=e*o;for(let u=c+o;c!==u;c+=4)wn.slerpFlat(r,0,a,c-o,a,c,l);return r}},qr=class extends fn{constructor(e,t,i,s){super(e,t,i,s)}InterpolantFactoryMethodLinear(e){return new Lo(this.times,this.values,this.getValueSize(),e)}};qr.prototype.ValueTypeName="quaternion";qr.prototype.InterpolantFactoryMethodSmooth=void 0;var zi=class extends fn{constructor(e,t,i){super(e,t,i)}};zi.prototype.ValueTypeName="string";zi.prototype.ValueBufferType=Array;zi.prototype.DefaultInterpolation=Ar;zi.prototype.InterpolantFactoryMethodLinear=void 0;zi.prototype.InterpolantFactoryMethodSmooth=void 0;var Do=class extends fn{constructor(e,t,i,s){super(e,t,i,s)}};Do.prototype.ValueTypeName="vector";var No=class{constructor(e,t,i){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=i,this._abortController=null,this.itemStart=function(u){o++,r===!1&&s.onStart!==void 0&&s.onStart(u,a,o),r=!0},this.itemEnd=function(u){a++,s.onProgress!==void 0&&s.onProgress(u,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(u){s.onError!==void 0&&s.onError(u)},this.resolveURL=function(u){return u=u.normalize("NFC"),l?l(u):u},this.setURLModifier=function(u){return l=u,this},this.addHandler=function(u,d){return c.push(u,d),this},this.removeHandler=function(u){let d=c.indexOf(u);return d!==-1&&c.splice(d,2),this},this.getHandler=function(u){for(let d=0,f=c.length;d<f;d+=2){let p=c[d],x=c[d+1];if(p.global&&(p.lastIndex=0),p.test(u))return x}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Bf=new No,Uo=class{constructor(e){this.manager=e!==void 0?e:Bf,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let i=this;return new Promise(function(s,r){i.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};Uo.DEFAULT_MATERIAL_NAME="__DEFAULT";var ls=class extends At{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new ze(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},Yr=class extends ls{constructor(e,t,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(At.DEFAULT_UP),this.updateMatrix(),this.groundColor=new ze(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},Nc=new ct,Xu=new z,qu=new z,Qs=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new We(512,512),this.mapType=an,this.map=null,this.mapPass=null,this.matrix=new ct,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Fi,this._frameExtents=new We(1,1),this._viewportCount=1,this._viewports=[new bt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;Xu.setFromMatrixPosition(e.matrixWorld),t.position.copy(Xu),qu.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(qu),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,i,s){Nc.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),i.setFromProjectionMatrix(Nc,e.coordinateSystem,e.reversedDepth);let r=this._frameExtents,a=s?s.z/r.x:1,o=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;e.coordinateSystem===Ws||e.reversedDepth?t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(Nc)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},to=new z,no=new wn,jn=new z,Zr=class extends At{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ct,this.projectionMatrix=new ct,this.projectionMatrixInverse=new ct,this.coordinateSystem=Sn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(to,no,jn),jn.x===1&&jn.y===1&&jn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(to,no,jn.set(1,1,1)).invert()}updateWorldMatrix(e,t,i=!1){super.updateWorldMatrix(e,t,i),this.matrixWorld.decompose(to,no,jn),jn.x===1&&jn.y===1&&jn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(to,no,jn.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},Di=new z,Yu=new We,Zu=new We,Gt=class extends Zr{constructor(e=50,t=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Lr*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(uc*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Lr*2*Math.atan(Math.tan(uc*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){Di.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Di.x,Di.y).multiplyScalar(-e/Di.z),Di.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Di.x,Di.y).multiplyScalar(-e/Di.z)}getViewSize(e,t){return this.getViewBounds(e,Yu,Zu),t.subVectors(Zu,Yu)}setViewOffset(e,t,i,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(uc*.5*this.fov)/this.zoom,i=2*t,s=this.aspect*i,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,t-=a.offsetY*i/c,s*=a.width/l,i*=a.height/c}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},kc=class extends Qs{constructor(){super(new Gt(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,i=Lr*2*e.angle*this.focus,s=this.mapSize.width/this.mapSize.height*this.aspect,r=e.distance||t.far;(i!==t.fov||s!==t.aspect||r!==t.far)&&(t.fov=i,t.aspect=s,t.far=r,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this.aspect=e.aspect,this}toJSON(){let e=super.toJSON();return e.focus=this.focus,e.aspect=this.aspect,e}},Jr=class extends ls{constructor(e,t,i=0,s=Math.PI/3,r=0,a=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(At.DEFAULT_UP),this.updateMatrix(),this.target=new At,this.distance=i,this.angle=s,this.penumbra=r,this.decay=a,this.map=null,this.shadow=new kc}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.map=e.map,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.angle=this.angle,t.object.decay=this.decay,t.object.penumbra=this.penumbra,t.object.target=this.target.uuid,this.map&&this.map.isTexture&&(t.object.map=this.map.toJSON(e).uuid),t.object.shadow=this.shadow.toJSON(),t}},Hc=class extends Qs{constructor(){super(new Gt(90,1,.5,500)),this.isPointLightShadow=!0}},Kr=class extends ls{constructor(e,t,i=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=i,this.decay=s,this.shadow=new Hc}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},$r=class extends Zr{constructor(e=-1,t=1,i=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-e,a=i+e,o=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=u*this.view.offsetY,l=o-u*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Gc=class extends Qs{constructor(){super(new $r(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},jr=class extends ls{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(At.DEFAULT_UP),this.updateMatrix(),this.target=new At,this.shadow=new Gc}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}};var zs=-90,ks=1,er=class extends At{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Gt(zs,ks,e,t);s.layers=this.layers,this.add(s);let r=new Gt(zs,ks,e,t);r.layers=this.layers,this.add(r);let a=new Gt(zs,ks,e,t);a.layers=this.layers,this.add(a);let o=new Gt(zs,ks,e,t);o.layers=this.layers,this.add(o);let l=new Gt(zs,ks,e,t);l.layers=this.layers,this.add(l);let c=new Gt(zs,ks,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[i,s,r,a,o,l]=t;for(let c of t)this.remove(c);if(e===Sn)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===Ws)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,u]=this.children,d=e.getRenderTarget(),f=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),x=e.xr.enabled;e.xr.enabled=!1;let M=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let g=!1;e.isWebGLRenderer===!0?g=e.state.buffers.depth.getReversed():g=e.reversedDepthBuffer,e.setRenderTarget(i,0,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(i,1,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(i,2,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(i,3,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(i,4,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),i.texture.mipmapsAutoUpdate=M,e.setRenderTarget(i,5,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,u),e.setRenderTarget(d,f,p),e.xr.enabled=x,i.texture.needsPMREMUpdate=!0}},Fo=class extends Gt{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}};var gh="\\[\\]\\.:\\/",Hp=new RegExp("["+gh+"]","g"),xh="[^"+gh+"]",Gp="[^"+gh.replace("\\.","")+"]",Vp=/((?:WC+[\/:])*)/.source.replace("WC",xh),Wp=/(WCOD+)?/.source.replace("WCOD",Gp),Xp=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",xh),qp=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",xh),Yp=new RegExp("^"+Vp+Wp+Xp+qp+"$"),Zp=["material","materials","bones","map"],Vc=class{constructor(e,t,i){let s=i||_t.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(e,t)}setValue(e,t){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].unbind()}},_t=class n{constructor(e,t,i){this.path=t,this.parsedPath=i||n.parseTrackName(t),this.node=n.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,i){return e&&e.isAnimationObjectGroup?new n.Composite(e,t,i):new n(e,t,i)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Hp,"")}static parseTrackName(e){let t=Yp.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let i={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);Zp.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let i=e.skeleton.getBoneByName(t);if(i!==void 0)return i}if(e.children){let i=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let l=i(o.children);if(l)return l}return null},s=i(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)e[t++]=i[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,i=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=n.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){Be("PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let c=t.objectIndex;switch(i){case"materials":if(!e.material){ke("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){ke("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){ke("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let u=0;u<e.length;u++)if(e[u].name===c){c=u;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){ke("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){ke("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[i]===void 0){ke("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[i]}if(c!==void 0){if(e[c]===void 0){ke("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let a=e[s];if(a===void 0){let c=t.nodeName;ke("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){ke("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){ke("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};_t.Composite=Vc;_t.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};_t.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};_t.prototype.GetterByBindingType=[_t.prototype._getValue_direct,_t.prototype._getValue_array,_t.prototype._getValue_arrayElement,_t.prototype._getValue_toArray];_t.prototype.SetterByBindingTypeAndVersioning=[[_t.prototype._setValue_direct,_t.prototype._setValue_direct_setNeedsUpdate,_t.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[_t.prototype._setValue_array,_t.prototype._setValue_array_setNeedsUpdate,_t.prototype._setValue_array_setMatrixWorldNeedsUpdate],[_t.prototype._setValue_arrayElement,_t.prototype._setValue_arrayElement_setNeedsUpdate,_t.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[_t.prototype._setValue_fromArray,_t.prototype._setValue_fromArray_setNeedsUpdate,_t.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var By=new Float32Array(1);var Sh=class Sh{constructor(e,t,i,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,i,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let i=0;i<4;i++)this.elements[i]=e[i+t];return this}set(e,t,i,s){let r=this.elements;return r[0]=e,r[2]=t,r[1]=i,r[3]=s,this}};Sh.prototype.isMatrix2=!0;var Wc=Sh;function _h(n,e,t,i){let s=Jp(i);switch(t){case oh:return n*e;case ch:return n*e/s.components*s.byteLength;case qo:return n*e/s.components*s.byteLength;case Gi:return n*e*2/s.components*s.byteLength;case Yo:return n*e*2/s.components*s.byteLength;case lh:return n*e*3/s.components*s.byteLength;case qn:return n*e*4/s.components*s.byteLength;case Zo:return n*e*4/s.components*s.byteLength;case ia:case sa:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case ra:case aa:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Ko:case jo:return Math.max(n,16)*Math.max(e,8)/4;case Jo:case $o:return Math.max(n,8)*Math.max(e,8)/2;case Qo:case el:case nl:case il:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case tl:case oa:case sl:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case rl:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case al:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case ol:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case ll:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case cl:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case hl:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case ul:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case fl:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case dl:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case pl:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case ml:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case gl:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case xl:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case _l:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case yl:case vl:case Ml:return Math.ceil(n/4)*Math.ceil(e/4)*16;case bl:case Sl:return Math.ceil(n/4)*Math.ceil(e/4)*8;case la:case wl:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Jp(n){switch(n){case an:case ih:return{byteLength:1,components:1};case ir:case sh:case Xn:return{byteLength:2,components:1};case Wo:case Xo:return{byteLength:2,components:4};case Vn:case Vo:case Wn:return{byteLength:4,components:1};case rh:case ah:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?Be("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");function ad(){let n=null,e=!1,t=null,i=null;function s(r,a){i=n.requestAnimationFrame(s),t(r,a)}return{start:function(){e!==!0&&t!==null&&n!==null&&(i=n.requestAnimationFrame(s),e=!0)},stop:function(){n!==null&&n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){n=r}}}function $p(n){let e=new WeakMap;function t(o,l){let c=o.array,u=o.usage,d=c.byteLength,f=n.createBuffer();n.bindBuffer(l,f),n.bufferData(l,c,u),o.onUploadCallback();let p;if(c instanceof Float32Array)p=n.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)p=n.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?p=n.HALF_FLOAT:p=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)p=n.SHORT;else if(c instanceof Uint32Array)p=n.UNSIGNED_INT;else if(c instanceof Int32Array)p=n.INT;else if(c instanceof Int8Array)p=n.BYTE;else if(c instanceof Uint8Array)p=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)p=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:f,type:p,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:d}}function i(o,l,c){let u=l.array,d=l.updateRanges;if(n.bindBuffer(c,o),d.length===0)n.bufferSubData(c,0,u);else{d.sort((p,x)=>p.start-x.start);let f=0;for(let p=1;p<d.length;p++){let x=d[f],M=d[p];M.start<=x.start+x.count+1?x.count=Math.max(x.count,M.start+M.count-x.start):(++f,d[f]=M)}d.length=f+1;for(let p=0,x=d.length;p<x;p++){let M=d[p];n.bufferSubData(c,M.start*u.BYTES_PER_ELEMENT,u,M.start,M.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=e.get(o);l&&(n.deleteBuffer(l.buffer),e.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let u=e.get(o);(!u||u.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=e.get(o);if(c===void 0)e.set(o,t(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,o,l),c.version=o.version}}return{get:s,remove:r,update:a}}var jp=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Qp=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,em=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,tm=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,nm=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,im=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,sm=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,rm=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,am=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,om=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,lm=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,cm=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,hm=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,um=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,fm=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,dm=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,pm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,mm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,gm=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,xm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,_m=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,ym=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,vm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,Mm=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,bm=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,Sm=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,wm=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Tm=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Em=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Am="gl_FragColor = linearToOutputTexel( gl_FragColor );",Rm=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Cm=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,Im=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,Pm=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Lm=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Dm=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Nm=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Um=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Fm=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Om=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Bm=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,zm=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,km=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Hm=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Gm=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,Vm=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,Wm=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Xm=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,qm=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Ym=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Zm=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Jm=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Km=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,$m=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,jm=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Qm=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,e0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,t0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,n0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,i0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,s0=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,r0=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,a0=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,o0=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,l0=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,c0=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,h0=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,u0=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,f0=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,d0=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,p0=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,m0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,g0=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,x0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,_0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,y0=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,v0=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,M0=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,b0=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,S0=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,w0=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,T0=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,E0=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,A0=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,R0=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,C0=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,I0=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,P0=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,L0=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,D0=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,N0=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,U0=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,F0=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,O0=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,B0=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,z0=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,k0=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,H0=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,G0=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,V0=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,W0=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,X0=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,q0=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Y0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Z0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,J0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,K0=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,$0=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,j0=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Q0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,eg=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,tg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,ng=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ig=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,sg=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,rg=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,ag=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,og=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,lg=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cg=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,hg=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,ug=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,fg=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,dg=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,pg=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,mg=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,gg=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,xg=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,_g=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,yg=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,vg=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Mg=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,bg=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Sg=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,wg=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Tg=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Eg=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Ag=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Rg=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Cg=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Ig=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Ze={alphahash_fragment:jp,alphahash_pars_fragment:Qp,alphamap_fragment:em,alphamap_pars_fragment:tm,alphatest_fragment:nm,alphatest_pars_fragment:im,aomap_fragment:sm,aomap_pars_fragment:rm,batching_pars_vertex:am,batching_vertex:om,begin_vertex:lm,beginnormal_vertex:cm,bsdfs:hm,iridescence_fragment:um,bumpmap_pars_fragment:fm,clipping_planes_fragment:dm,clipping_planes_pars_fragment:pm,clipping_planes_pars_vertex:mm,clipping_planes_vertex:gm,color_fragment:xm,color_pars_fragment:_m,color_pars_vertex:ym,color_vertex:vm,common:Mm,defaultnormal_vertex:bm,displacementmap_pars_vertex:Sm,displacementmap_vertex:wm,emissivemap_fragment:Tm,emissivemap_pars_fragment:Em,colorspace_fragment:Am,colorspace_pars_fragment:Rm,envmap_fragment:Cm,envmap_common_pars_fragment:Im,envmap_pars_fragment:Pm,envmap_pars_vertex:Lm,envmap_physical_pars_fragment:Vm,envmap_vertex:Dm,fog_vertex:Nm,fog_pars_vertex:Um,fog_fragment:Fm,fog_pars_fragment:Om,gradientmap_pars_fragment:Bm,lightmap_pars_fragment:zm,lights_lambert_fragment:km,lights_lambert_pars_fragment:Hm,lights_pars_begin:Gm,lights_toon_fragment:Wm,lights_toon_pars_fragment:Xm,lights_phong_fragment:qm,lights_phong_pars_fragment:Ym,lights_physical_fragment:Zm,lights_physical_pars_fragment:Jm,lights_fragment_begin:Km,lights_fragment_maps:$m,lights_fragment_end:jm,lightprobes_pars_fragment:Qm,logdepthbuf_fragment:e0,logdepthbuf_pars_fragment:t0,logdepthbuf_pars_vertex:n0,logdepthbuf_vertex:i0,map_fragment:s0,map_pars_fragment:r0,map_particle_fragment:a0,map_particle_pars_fragment:o0,metalnessmap_fragment:l0,metalnessmap_pars_fragment:c0,morphinstance_vertex:h0,morphcolor_vertex:u0,morphnormal_vertex:f0,morphtarget_pars_vertex:d0,morphtarget_vertex:p0,normal_fragment_begin:m0,normal_fragment_maps:g0,normal_pars_fragment:x0,normal_pars_vertex:_0,normal_vertex:y0,normalmap_pars_fragment:v0,clearcoat_normal_fragment_begin:M0,clearcoat_normal_fragment_maps:b0,clearcoat_pars_fragment:S0,iridescence_pars_fragment:w0,opaque_fragment:T0,packing:E0,premultiplied_alpha_fragment:A0,project_vertex:R0,dithering_fragment:C0,dithering_pars_fragment:I0,roughnessmap_fragment:P0,roughnessmap_pars_fragment:L0,shadowmap_pars_fragment:D0,shadowmap_pars_vertex:N0,shadowmap_vertex:U0,shadowmask_pars_fragment:F0,skinbase_vertex:O0,skinning_pars_vertex:B0,skinning_vertex:z0,skinnormal_vertex:k0,specularmap_fragment:H0,specularmap_pars_fragment:G0,tonemapping_fragment:V0,tonemapping_pars_fragment:W0,transmission_fragment:X0,transmission_pars_fragment:q0,uv_pars_fragment:Y0,uv_pars_vertex:Z0,uv_vertex:J0,worldpos_vertex:K0,background_vert:$0,background_frag:j0,backgroundCube_vert:Q0,backgroundCube_frag:eg,cube_vert:tg,cube_frag:ng,depth_vert:ig,depth_frag:sg,distance_vert:rg,distance_frag:ag,equirect_vert:og,equirect_frag:lg,linedashed_vert:cg,linedashed_frag:hg,meshbasic_vert:ug,meshbasic_frag:fg,meshlambert_vert:dg,meshlambert_frag:pg,meshmatcap_vert:mg,meshmatcap_frag:gg,meshnormal_vert:xg,meshnormal_frag:_g,meshphong_vert:yg,meshphong_frag:vg,meshphysical_vert:Mg,meshphysical_frag:bg,meshtoon_vert:Sg,meshtoon_frag:wg,points_vert:Tg,points_frag:Eg,shadow_vert:Ag,shadow_frag:Rg,sprite_vert:Cg,sprite_frag:Ig},Me={common:{diffuse:{value:new ze(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new He},alphaMap:{value:null},alphaMapTransform:{value:new He},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new He}},envmap:{envMap:{value:null},envMapRotation:{value:new He},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new He}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new He}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new He},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new He},normalScale:{value:new We(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new He},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new He}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new He}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new He}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ze(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new ze(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new He},alphaTest:{value:0},uvTransform:{value:new He}},sprite:{diffuse:{value:new ze(16777215)},opacity:{value:1},center:{value:new We(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new He},alphaMap:{value:null},alphaMapTransform:{value:new He},alphaTest:{value:0}}},si={basic:{uniforms:Zt([Me.common,Me.specularmap,Me.envmap,Me.aomap,Me.lightmap,Me.fog]),vertexShader:Ze.meshbasic_vert,fragmentShader:Ze.meshbasic_frag},lambert:{uniforms:Zt([Me.common,Me.specularmap,Me.envmap,Me.aomap,Me.lightmap,Me.emissivemap,Me.bumpmap,Me.normalmap,Me.displacementmap,Me.fog,Me.lights,{emissive:{value:new ze(0)},envMapIntensity:{value:1}}]),vertexShader:Ze.meshlambert_vert,fragmentShader:Ze.meshlambert_frag},phong:{uniforms:Zt([Me.common,Me.specularmap,Me.envmap,Me.aomap,Me.lightmap,Me.emissivemap,Me.bumpmap,Me.normalmap,Me.displacementmap,Me.fog,Me.lights,{emissive:{value:new ze(0)},specular:{value:new ze(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Ze.meshphong_vert,fragmentShader:Ze.meshphong_frag},standard:{uniforms:Zt([Me.common,Me.envmap,Me.aomap,Me.lightmap,Me.emissivemap,Me.bumpmap,Me.normalmap,Me.displacementmap,Me.roughnessmap,Me.metalnessmap,Me.fog,Me.lights,{emissive:{value:new ze(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ze.meshphysical_vert,fragmentShader:Ze.meshphysical_frag},toon:{uniforms:Zt([Me.common,Me.aomap,Me.lightmap,Me.emissivemap,Me.bumpmap,Me.normalmap,Me.displacementmap,Me.gradientmap,Me.fog,Me.lights,{emissive:{value:new ze(0)}}]),vertexShader:Ze.meshtoon_vert,fragmentShader:Ze.meshtoon_frag},matcap:{uniforms:Zt([Me.common,Me.bumpmap,Me.normalmap,Me.displacementmap,Me.fog,{matcap:{value:null}}]),vertexShader:Ze.meshmatcap_vert,fragmentShader:Ze.meshmatcap_frag},points:{uniforms:Zt([Me.points,Me.fog]),vertexShader:Ze.points_vert,fragmentShader:Ze.points_frag},dashed:{uniforms:Zt([Me.common,Me.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ze.linedashed_vert,fragmentShader:Ze.linedashed_frag},depth:{uniforms:Zt([Me.common,Me.displacementmap]),vertexShader:Ze.depth_vert,fragmentShader:Ze.depth_frag},normal:{uniforms:Zt([Me.common,Me.bumpmap,Me.normalmap,Me.displacementmap,{opacity:{value:1}}]),vertexShader:Ze.meshnormal_vert,fragmentShader:Ze.meshnormal_frag},sprite:{uniforms:Zt([Me.sprite,Me.fog]),vertexShader:Ze.sprite_vert,fragmentShader:Ze.sprite_frag},background:{uniforms:{uvTransform:{value:new He},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ze.background_vert,fragmentShader:Ze.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new He}},vertexShader:Ze.backgroundCube_vert,fragmentShader:Ze.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ze.cube_vert,fragmentShader:Ze.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ze.equirect_vert,fragmentShader:Ze.equirect_frag},distance:{uniforms:Zt([Me.common,Me.displacementmap,{referencePosition:{value:new z},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ze.distance_vert,fragmentShader:Ze.distance_frag},shadow:{uniforms:Zt([Me.lights,Me.fog,{color:{value:new ze(0)},opacity:{value:1}}]),vertexShader:Ze.shadow_vert,fragmentShader:Ze.shadow_frag}};si.physical={uniforms:Zt([si.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new He},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new He},clearcoatNormalScale:{value:new We(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new He},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new He},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new He},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new He},sheen:{value:0},sheenColor:{value:new ze(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new He},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new He},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new He},transmissionSamplerSize:{value:new We},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new He},attenuationDistance:{value:0},attenuationColor:{value:new ze(0)},specularColor:{value:new ze(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new He},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new He},anisotropyVector:{value:new We},anisotropyMap:{value:null},anisotropyMapTransform:{value:new He}}]),vertexShader:Ze.meshphysical_vert,fragmentShader:Ze.meshphysical_frag};var Al={r:0,b:0,g:0},Pg=new ct,od=new He;od.set(-1,0,0,0,1,0,0,0,1);function Lg(n,e,t,i,s,r){let a=new ze(0),o=s===!0?0:1,l,c,u=null,d=0,f=null;function p(b){let C=b.isScene===!0?b.background:null;if(C&&C.isTexture){let w=b.backgroundBlurriness>0;C=e.get(C,w)}return C}function x(b){let C=!1,w=p(b);w===null?g(a,o):w&&w.isColor&&(g(w,1),C=!0);let R=n.xr.getEnvironmentBlendMode();R==="additive"?t.buffers.color.setClear(0,0,0,1,r):R==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(n.autoClear||C)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function M(b,C){let w=p(C);w&&w.isCubeTexture?(c===void 0&&(c=new mt(new rn(1,1,1),new ti({name:"BackgroundCubeMaterial",uniforms:ps(si.backgroundCube.uniforms),vertexShader:si.backgroundCube.vertexShader,fragmentShader:si.backgroundCube.fragmentShader,side:en,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(R,A,_){this.matrixWorld.copyPosition(_.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=w,c.material.uniforms.backgroundBlurriness.value=C.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=C.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(Pg.makeRotationFromEuler(C.backgroundRotation)).transpose(),w.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(od),c.material.toneMapped=je.getTransfer(w.colorSpace)!==at,(u!==w||d!==w.version||f!==n.toneMapping)&&(c.material.needsUpdate=!0,u=w,d=w.version,f=n.toneMapping),c.layers.enableAll(),b.unshift(c,c.geometry,c.material,0,0,null)):w&&w.isTexture&&(l===void 0&&(l=new mt(new as(2,2),new ti({name:"BackgroundMaterial",uniforms:ps(si.background.uniforms),vertexShader:si.background.vertexShader,fragmentShader:si.background.fragmentShader,side:ki,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=w,l.material.uniforms.backgroundIntensity.value=C.backgroundIntensity,l.material.toneMapped=je.getTransfer(w.colorSpace)!==at,w.matrixAutoUpdate===!0&&w.updateMatrix(),l.material.uniforms.uvTransform.value.copy(w.matrix),(u!==w||d!==w.version||f!==n.toneMapping)&&(l.material.needsUpdate=!0,u=w,d=w.version,f=n.toneMapping),l.layers.enableAll(),b.unshift(l,l.geometry,l.material,0,0,null))}function g(b,C){b.getRGB(Al,mh(n)),t.buffers.color.setClear(Al.r,Al.g,Al.b,C,r)}function m(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return a},setClearColor:function(b,C=1){a.set(b),o=C,g(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(b){o=b,g(a,o)},render:x,addToRenderList:M,dispose:m}}function Dg(n,e){let t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=f(null),r=s,a=!1;function o(O,k,Z,L,J){let $=!1,K=d(O,L,Z,k);r!==K&&(r=K,c(r.object)),$=p(O,L,Z,J),$&&x(O,L,Z,J),J!==null&&e.update(J,n.ELEMENT_ARRAY_BUFFER),($||a)&&(a=!1,w(O,k,Z,L),J!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(J).buffer))}function l(){return n.createVertexArray()}function c(O){return n.bindVertexArray(O)}function u(O){return n.deleteVertexArray(O)}function d(O,k,Z,L){let J=L.wireframe===!0,$=i[k.id];$===void 0&&($={},i[k.id]=$);let K=O.isInstancedMesh===!0?O.id:0,se=$[K];se===void 0&&(se={},$[K]=se);let q=se[Z.id];q===void 0&&(q={},se[Z.id]=q);let E=q[J];return E===void 0&&(E=f(l()),q[J]=E),E}function f(O){let k=[],Z=[],L=[];for(let J=0;J<t;J++)k[J]=0,Z[J]=0,L[J]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:k,enabledAttributes:Z,attributeDivisors:L,object:O,attributes:{},index:null}}function p(O,k,Z,L){let J=r.attributes,$=k.attributes,K=0,se=Z.getAttributes();for(let q in se)if(se[q].location>=0){let P=J[q],U=$[q];if(U===void 0&&(q==="instanceMatrix"&&O.instanceMatrix&&(U=O.instanceMatrix),q==="instanceColor"&&O.instanceColor&&(U=O.instanceColor)),P===void 0||P.attribute!==U||U&&P.data!==U.data)return!0;K++}return r.attributesNum!==K||r.index!==L}function x(O,k,Z,L){let J={},$=k.attributes,K=0,se=Z.getAttributes();for(let q in se)if(se[q].location>=0){let P=$[q];P===void 0&&(q==="instanceMatrix"&&O.instanceMatrix&&(P=O.instanceMatrix),q==="instanceColor"&&O.instanceColor&&(P=O.instanceColor));let U={};U.attribute=P,P&&P.data&&(U.data=P.data),J[q]=U,K++}r.attributes=J,r.attributesNum=K,r.index=L}function M(){let O=r.newAttributes;for(let k=0,Z=O.length;k<Z;k++)O[k]=0}function g(O){m(O,0)}function m(O,k){let Z=r.newAttributes,L=r.enabledAttributes,J=r.attributeDivisors;Z[O]=1,L[O]===0&&(n.enableVertexAttribArray(O),L[O]=1),J[O]!==k&&(n.vertexAttribDivisor(O,k),J[O]=k)}function b(){let O=r.newAttributes,k=r.enabledAttributes;for(let Z=0,L=k.length;Z<L;Z++)k[Z]!==O[Z]&&(n.disableVertexAttribArray(Z),k[Z]=0)}function C(O,k,Z,L,J,$,K){K===!0?n.vertexAttribIPointer(O,k,Z,J,$):n.vertexAttribPointer(O,k,Z,L,J,$)}function w(O,k,Z,L){M();let J=L.attributes,$=Z.getAttributes(),K=k.defaultAttributeValues;for(let se in $){let q=$[se];if(q.location>=0){let E=J[se];if(E===void 0&&(se==="instanceMatrix"&&O.instanceMatrix&&(E=O.instanceMatrix),se==="instanceColor"&&O.instanceColor&&(E=O.instanceColor)),E!==void 0){let P=E.normalized,U=E.itemSize,X=e.get(E);if(X===void 0)continue;let W=X.buffer,Q=X.type,oe=X.bytesPerElement,Te=Q===n.INT||Q===n.UNSIGNED_INT||E.gpuType===Vo;if(E.isInterleavedBufferAttribute){let he=E.data,le=he.isInterleavedBuffer===!0?he.stride:he.itemSize,Ae=E.offset;if(he.isInstancedInterleavedBuffer||he.isInstancedBufferAttribute){for(let me=0;me<q.locationSize;me++)m(q.location+me,he.meshPerAttribute);O.isInstancedMesh!==!0&&L._maxInstanceCount===void 0&&(L._maxInstanceCount=he.meshPerAttribute*he.count)}else for(let me=0;me<q.locationSize;me++)g(q.location+me);n.bindBuffer(n.ARRAY_BUFFER,W);for(let me=0;me<q.locationSize;me++)C(q.location+me,U/q.locationSize,Q,P,le*oe,(Ae+U/q.locationSize*me)*oe,Te)}else{if(E.isInstancedBufferAttribute){for(let he=0;he<q.locationSize;he++)m(q.location+he,E.meshPerAttribute);O.isInstancedMesh!==!0&&L._maxInstanceCount===void 0&&(L._maxInstanceCount=E.meshPerAttribute*E.count)}else for(let he=0;he<q.locationSize;he++)g(q.location+he);n.bindBuffer(n.ARRAY_BUFFER,W);for(let he=0;he<q.locationSize;he++)C(q.location+he,U/q.locationSize,Q,P,U*oe,U/q.locationSize*he*oe,Te)}}else if(K!==void 0){let P=K[se];if(P!==void 0)switch(P.length){case 2:n.vertexAttrib2fv(q.location,P);break;case 3:n.vertexAttrib3fv(q.location,P);break;case 4:n.vertexAttrib4fv(q.location,P);break;default:n.vertexAttrib1fv(q.location,P)}}}}b()}function R(){B();for(let O in i){let k=i[O];for(let Z in k){let L=k[Z];for(let J in L){let $=L[J];for(let K in $)u($[K].object),delete $[K];delete L[J]}}delete i[O]}}function A(O){if(i[O.id]===void 0)return;let k=i[O.id];for(let Z in k){let L=k[Z];for(let J in L){let $=L[J];for(let K in $)u($[K].object),delete $[K];delete L[J]}}delete i[O.id]}function _(O){for(let k in i){let Z=i[k];for(let L in Z){let J=Z[L];if(J[O.id]===void 0)continue;let $=J[O.id];for(let K in $)u($[K].object),delete $[K];delete J[O.id]}}}function S(O){for(let k in i){let Z=i[k],L=O.isInstancedMesh===!0?O.id:0,J=Z[L];if(J!==void 0){for(let $ in J){let K=J[$];for(let se in K)u(K[se].object),delete K[se];delete J[$]}delete Z[L],Object.keys(Z).length===0&&delete i[k]}}}function B(){N(),a=!0,r!==s&&(r=s,c(r.object))}function N(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:B,resetDefaultState:N,dispose:R,releaseStatesOfGeometry:A,releaseStatesOfObject:S,releaseStatesOfProgram:_,initAttributes:M,enableAttribute:g,disableUnusedAttributes:b}}function Ng(n,e,t){let i;function s(l){i=l}function r(l,c){n.drawArrays(i,l,c),t.update(c,i,1)}function a(l,c,u){u!==0&&(n.drawArraysInstanced(i,l,c,u),t.update(c,i,u))}function o(l,c,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,u);let f=0;for(let p=0;p<u;p++)f+=c[p];t.update(f,i,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function Ug(n,e,t,i){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let _=e.get("EXT_texture_filter_anisotropic");s=n.getParameter(_.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(_){return!(_!==qn&&i.convert(_)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(_){let S=_===Xn&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(_!==an&&_!==Wn&&!S&&i.convert(_)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE))}function l(_){if(_==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";_="mediump"}return _==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",u=l(c);u!==c&&(Be("WebGLRenderer:",c,"not supported, using",u,"instead."),c=u);let d=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),f=t.logarithmicDepthBuffer===!0&&d===!1;t.reversedDepthBuffer===!0&&d===!1&&Be("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&d===!0&&Be("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let p=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),x=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),M=n.getParameter(n.MAX_TEXTURE_SIZE),g=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),m=n.getParameter(n.MAX_VERTEX_ATTRIBS),b=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),C=n.getParameter(n.MAX_VARYING_VECTORS),w=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),R=n.getParameter(n.MAX_SAMPLES),A=n.getParameter(n.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:f,reversedDepthBuffer:d,maxTextures:p,maxVertexTextures:x,maxTextureSize:M,maxCubemapSize:g,maxAttributes:m,maxVertexUniforms:b,maxVaryings:C,maxFragmentUniforms:w,maxSamples:R,samples:A}}function Fg(n){let e=this,t=null,i=0,s=!1,r=!1,a=new zn,o=new He,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(d,f){let p=d.length!==0||f||i!==0||s;return s=f,i=d.length,p},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,f){t=u(d,f,0)},this.setState=function(d,f,p){let x=d.clippingPlanes,M=d.clipIntersection,g=d.clipShadows,m=n.get(d);if(!s||x===null||x.length===0||r&&!g)r?u(null):c();else{let b=r?0:i,C=b*4,w=m.clippingState||null;l.value=w,w=u(x,f,C,p);for(let R=0;R!==C;++R)w[R]=t[R];m.clippingState=w,this.numIntersection=M?this.numPlanes:0,this.numPlanes+=b}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function u(d,f,p,x){let M=d!==null?d.length:0,g=null;if(M!==0){if(g=l.value,x!==!0||g===null){let m=p+M*4,b=f.matrixWorldInverse;o.getNormalMatrix(b),(g===null||g.length<m)&&(g=new Float32Array(m));for(let C=0,w=p;C!==M;++C,w+=4)a.copy(d[C]).applyMatrix4(b,o),a.normal.toArray(g,w),g[w+3]=a.constant}l.value=g,l.needsUpdate=!0}return e.numPlanes=M,e.numIntersection=0,g}}var ua=class extends un{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let i={width:e,height:e,depth:1},s=[i,i,i,i,i,i];this.texture=new Vr(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new rn(5,5,5),r=new ti({name:"CubemapFromEquirect",uniforms:ps(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:en,blending:cs});r.uniforms.tEquirect.value=t;let a=new mt(s,r),o=t.minFilter;return t.minFilter===vi&&(t.minFilter=jt),new er(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,i=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,i,s);e.setRenderTarget(r)}},zf=256,Og=3,Bg=20,ld=256,cd=16,zg=3,kg=new z,Hg=new ze,Cl=class n{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new er(1,10,null),this._boxMesh=new mt(new rn(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,i=.1,s=100,r={}){let{size:a=256,position:o=kg}=r,l=this._renderer;this._setSize(a);let c=this._allocateTarget(),u=this._getSourceTarget(!0);t>0&&(u.texture.mipmapsAutoUpdate=!1);let d=l.autoClear,f=l.autoClearColor,p=l.autoClearDepth,x=l.autoClearStencil,M=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,M===null&&(e.background=l.getClearColor(Hg));let g=new er(i,s,u);return g.position.copy(o),g.update(l,e),l.autoClear=d,l.autoClearColor=f,l.autoClearDepth=p,l.autoClearStencil=x,e.background=M,t>0&&(u.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Gf(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Hf(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(zf,Pf(e))}_fromTexture(e,t){e.mapping===us||e.mapping===nr?this._setSize(e.image.length===0?zf:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let i=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(i),i}_allocateTarget(){let e=this._cubeSize,t=kf(e,!1,!1),i=Math.log2(e)-Og;for(let s=0;s<=i;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==t||e&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=kf(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,i){let s=this._boxMesh,r=this._cubeCamera;s.material=i,r.renderTarget=e,r.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===us||e.mapping===nr?(this._cubemapMaterial===null&&(this._cubemapMaterial=Gf()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Hf()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=Gg(),this._integrationMaterial=Vg());let t=this._cubeSize,i=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/cd);for(let a=0;a<=i;a++){let o=n.lodToRoughness(a,i);if(a>i-zg)r.roughness.value=o,this._renderCube(e,a,this._integrationMaterial);else{let l=o>0?Math.log2(t)+.5*Math.log2(6/(ld*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=l,this._renderCube(e,a,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=Wg());let i=this._blurMaterial,s=i.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._renderCube(e,0,i),s.envMap.value=e.texture,this._renderCube(r,0,i)}};function kf(n,e,t){return new ua(n,{minFilter:vi,generateMipmaps:e,type:Xn,colorSpace:Rr,depthBuffer:t})}function fa(n,e,t){return new ti({name:n,uniforms:e,vertexShader:Ze.cube_vert,fragmentShader:t,side:en,blending:cs,depthTest:!1,depthWrite:!1})}function Gg(){return fa("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${ld}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Vg(){return fa("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:cd}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Wg(){return fa("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Bg}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function Hf(){return fa("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function Gf(){return fa("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function Xg(n){let e=new WeakMap,t=new WeakMap,i=null;function s(f,p=!1){return f==null?null:p?a(f):r(f)}function r(f){if(f&&f.isTexture){let p=f.mapping;if(p===ko||p===Ho)if(e.has(f)){let x=e.get(f).texture;return o(x,f.mapping)}else{let x=f.image;if(x&&x.height>0){let M=new ua(x.height);return M.fromEquirectangularTexture(n,f),e.set(f,M),f.addEventListener("dispose",c),o(M.texture,f.mapping)}else return null}}return f}function a(f){if(f&&f.isTexture&&f.isPMREMTexture!==!0){let p=f.mapping,x=p===ko||p===Ho,M=p===us||p===nr;if(x||M){let g=t.get(f),m=g!==void 0?g.texture.pmremVersion:0;if(f.isRenderTargetTexture&&f.pmremVersion!==m)return i===null&&(i=new Cl(n)),g=x?i.fromEquirectangular(f,g):i.fromCubemap(f,g),g.texture.pmremVersion=f.pmremVersion,t.set(f,g),g.texture;if(g!==void 0)return g.texture;{let b=f.image;return x&&b&&b.height>0||M&&b&&l(b)?(i===null&&(i=new Cl(n)),g=x?i.fromEquirectangular(f):i.fromCubemap(f),g.texture.pmremVersion=f.pmremVersion,t.set(f,g),f.addEventListener("dispose",u),g.texture):null}}}return f}function o(f,p){return p===ko?f.mapping=us:p===Ho&&(f.mapping=nr),f}function l(f){let p=0,x=6;for(let M=0;M<x;M++)f[M]!==void 0&&p++;return p===x}function c(f){let p=f.target;p.removeEventListener("dispose",c);let x=e.get(p);x!==void 0&&(e.delete(p),x.dispose())}function u(f){let p=f.target;p.removeEventListener("dispose",u);let x=t.get(p);x!==void 0&&(t.delete(p),x.dispose())}function d(){e=new WeakMap,t=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:s,dispose:d}}function qg(n){let e={};function t(i){if(e[i]!==void 0)return e[i];let s=n.getExtension(i);return e[i]=s,s}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){let s=t(i);return s===null&&Er("WebGLRenderer: "+i+" extension not supported."),s}}}function Yg(n,e,t,i){let s={},r=new WeakMap,a=new FinalizationRegistry(x=>delete s[x]);function o(x){l(x.target)}function l(x){x.index!==null&&e.remove(x.index);for(let g in x.attributes)e.remove(x.attributes[g]);x.removeEventListener("dispose",o),delete s[x.id],a.unregister(x);let M=r.get(x);M&&(e.remove(M),r.delete(x)),i.releaseStatesOfGeometry(x),x.isInstancedBufferGeometry===!0&&delete x._maxInstanceCount,t.memory.geometries--}function c(x,M){return s[M.id]!==void 0||(M.addEventListener("dispose",o),s[M.id]=new WeakRef(M),a.register(M,M.id,M),t.memory.geometries++),M}function u(x){let M=x.attributes;for(let g in M)e.update(M[g],n.ARRAY_BUFFER)}function d(x){let M=x.index,g=x.attributes.position,m=0;if(g===void 0)return;let b=M!==null?M.array.length:g.array.length/3-1,C=g.count>=65535?Br:Or,w=new C(Math.ceil(b/3)*6,1),R=w.array;if(M!==null){let _=M.array;m=M.version;for(let S=0,B=0;S<b;S+=3){let N=_[S+0],O=_[S+1],k=_[S+2];R[B++]=N,R[B++]=O,R[B++]=O,R[B++]=k,R[B++]=k,R[B++]=N}}else{m=g.version;for(let _=0,S=0;_<b;_+=3){let B=_+0,N=_+1,O=_+2;R[S++]=B,R[S++]=N,R[S++]=N,R[S++]=O,R[S++]=O,R[S++]=B}}w.version=m;let A=r.get(x);A&&e.remove(A),r.set(x,w)}function f(x){let M=r.get(x);if(M){let g=x.index;g!==null&&M.version<g.version&&d(x)}else d(x);return r.get(x)}function p(){for(let x in s){let M=s[x].deref();M!==void 0&&l(M)}}return{get:c,update:u,getWireframeAttribute:f,dispose:p}}function Zg(n,e,t){let i;function s(d){i=d}let r,a;function o(d){r=d.type,a=d.bytesPerElement}function l(d,f){n.drawElements(i,f,r,d*a),t.update(f,i,1)}function c(d,f,p){p!==0&&(n.drawElementsInstanced(i,f,r,d*a,p),t.update(f,i,p))}function u(d,f,p){if(p===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,f,0,r,d,0,p);let M=0;for(let g=0;g<p;g++)M+=f[g];t.update(M,i,1)}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=u}function Jg(n){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(t.calls++,a){case n.TRIANGLES:t.triangles+=o*(r/3);break;case n.LINES:t.lines+=o*(r/2);break;case n.LINE_STRIP:t.lines+=o*(r-1);break;case n.LINE_LOOP:t.lines+=o*r;break;case n.POINTS:t.points+=o*r;break;default:ke("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:i}}function Kg(n,e,t){let i=new WeakMap,s=new bt;function r(a,o,l){let c=a.morphTargetInfluences,u=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,d=u!==void 0?u.length:0,f=i.get(o);if(f===void 0||f.count!==d){let B=function(){_.dispose(),i.delete(o),o.removeEventListener("dispose",B)};f!==void 0&&f.texture.dispose();let p=o.morphAttributes.position!==void 0,x=o.morphAttributes.normal!==void 0,M=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],m=o.morphAttributes.normal||[],b=o.morphAttributes.color||[],C=0;p===!0&&(C=1),x===!0&&(C=2),M===!0&&(C=3);let w=o.attributes.position.count*C,R=1;w>e.maxTextureSize&&(R=Math.ceil(w/e.maxTextureSize),w=e.maxTextureSize);let A=new Float32Array(w*R*4*d),_=new Dr(A,w,R,d);_.type=Wn,_.needsUpdate=!0;let S=C*4;for(let N=0;N<d;N++){let O=g[N],k=m[N],Z=b[N],L=w*R*4*N;for(let J=0;J<O.count;J++){let $=J*S;p===!0&&(s.fromBufferAttribute(O,J),A[L+$+0]=s.x,A[L+$+1]=s.y,A[L+$+2]=s.z,A[L+$+3]=0),x===!0&&(s.fromBufferAttribute(k,J),A[L+$+4]=s.x,A[L+$+5]=s.y,A[L+$+6]=s.z,A[L+$+7]=0),M===!0&&(s.fromBufferAttribute(Z,J),A[L+$+8]=s.x,A[L+$+9]=s.y,A[L+$+10]=s.z,A[L+$+11]=Z.itemSize===4?s.w:1)}}f={count:d,texture:_,size:new We(w,R)},i.set(o,f),o.addEventListener("dispose",B)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",a.morphTexture,t);else{let p=0;for(let M=0;M<c.length;M++)p+=c[M];let x=o.morphTargetsRelative?1:1-p;l.getUniforms().setValue(n,"morphTargetBaseInfluence",x),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",f.texture,t),l.getUniforms().setValue(n,"morphTargetsTextureSize",f.size)}return{update:r}}function $g(n,e,t,i,s){let r=new WeakMap;function a(c){let u=s.render.frame,d=c.geometry,f=e.get(c,d);if(r.get(f)!==u&&(e.update(f),r.set(f,u)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==u&&(t.update(c.instanceMatrix,n.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,n.ARRAY_BUFFER),r.set(c,u))),c.isSkinnedMesh){let p=c.skeleton;r.get(p)!==u&&(p.update(),r.set(p,u))}return f}function o(){r=new WeakMap}function l(c){let u=c.target;u.removeEventListener("dispose",l),i.releaseStatesOfObject(u),t.remove(u.instanceMatrix),u.instanceColor!==null&&t.remove(u.instanceColor)}return{update:a,dispose:o}}var jg={[Kc]:"LINEAR_TONE_MAPPING",[$c]:"REINHARD_TONE_MAPPING",[jc]:"CINEON_TONE_MAPPING",[ta]:"ACES_FILMIC_TONE_MAPPING",[eh]:"AGX_TONE_MAPPING",[th]:"NEUTRAL_TONE_MAPPING",[Qc]:"CUSTOM_TONE_MAPPING"};function Qg(n,e,t,i,s,r){let a=new un(e,t,{type:n,depthBuffer:s,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,c=null,u=new zt;u.setAttribute("position",new pt([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute("uv",new pt([0,2,0,0,2,0],2));let d=new So({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new mt(u,d),p=new $r(-1,1,1,-1,0,1),x=null,M=null,g=!1,m,b=null,C=[],w=!1;this.setSize=function(R,A){a.setSize(R,A),o!==null&&o.setSize(R,A),l!==null&&l.setSize(R,A);for(let _=0;_<C.length;_++){let S=C[_];S.setSize&&S.setSize(R,A)}},this.setEffects=function(R){C=R,w=C.length>0&&C[0].isRenderPass===!0;let A=a.width,_=a.height;C.length>0&&o===null&&(o=new un(A,_,{type:Xn,depthBuffer:!1,stencilBuffer:!1}),l=new un(A,_,{type:Xn,depthBuffer:!1,stencilBuffer:!1}));let S=s===!0&&C.some(B=>B.needsDepthTexture===!0);S!==(a.depthTexture!==null)&&(S===!0&&c===null&&(c=new yi(A,_),r===!0&&(c.format=Mi,c.type=fs)),a.dispose(),a.depthTexture=S?c:null,a.resolveDepthBuffer=S,a.storeMultisampledDepthBuffer=S);for(let B=0;B<C.length;B++){let N=C[B];N.setSize&&N.setSize(A,_),S&&N.needsDepthTexture===!0&&N.setDepthTexture&&N.setDepthTexture(c)}},this.begin=function(R,A){if(g||R.toneMapping===ni&&C.length===0)return!1;if(b=A,A!==null){let _=A.width,S=A.height;(a.width!==_||a.height!==S)&&this.setSize(_,S)}return w===!1&&R.setRenderTarget(a),m=R.toneMapping,R.toneMapping=ni,!0},this.hasRenderPass=function(){return w},this.end=function(R,A){R.toneMapping=m,g=!0;let _=a,S=o;for(let B=0;B<C.length;B++){let N=C[B];N.enabled!==!1&&(N.render(R,S,_,A),N.needsSwap!==!1&&(_=S,S=S===o?l:o))}if(x!==R.outputColorSpace||M!==R.toneMapping){x=R.outputColorSpace,M=R.toneMapping,d.defines={},je.getTransfer(x)===at&&(d.defines.SRGB_TRANSFER="");let B=jg[M];B&&(d.defines[B]=""),d.needsUpdate=!0}d.uniforms.tDiffuse.value=_.texture,R.setRenderTarget(b),R.render(f,p),b=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),u.dispose(),d.dispose()}}var hd=new Qt,ud=new yi(1,1),fd=new Wr(1),dd=new Dr,pd=new xo,md=new Vr,Vf=[],Wf=[],Xf=new Float32Array(16),qf=new Float32Array(9),Yf=new Float32Array(4);function rr(n,e,t){let i=n[0];if(i<=0||i>0)return n;let s=e*t,r=Vf[s];if(r===void 0&&(r=new Float32Array(s),Vf[s]=r),e!==0){i.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,n[a].toArray(r,o)}return r}function Lt(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function Dt(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function Pl(n,e){let t=Wf[e];t===void 0&&(t=new Int32Array(e),Wf[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function ex(n,e){let t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function tx(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Lt(t,e))return;n.uniform2fv(this.addr,e),Dt(t,e)}}function nx(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Lt(t,e))return;n.uniform3fv(this.addr,e),Dt(t,e)}}function ix(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Lt(t,e))return;n.uniform4fv(this.addr,e),Dt(t,e)}}function sx(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Lt(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),Dt(t,e)}else{if(Lt(t,i))return;Yf.set(i),n.uniformMatrix2fv(this.addr,!1,Yf),Dt(t,i)}}function rx(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Lt(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),Dt(t,e)}else{if(Lt(t,i))return;qf.set(i),n.uniformMatrix3fv(this.addr,!1,qf),Dt(t,i)}}function ax(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Lt(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),Dt(t,e)}else{if(Lt(t,i))return;Xf.set(i),n.uniformMatrix4fv(this.addr,!1,Xf),Dt(t,i)}}function ox(n,e){let t=this.cache;t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function lx(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Lt(t,e))return;n.uniform2iv(this.addr,e),Dt(t,e)}}function cx(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Lt(t,e))return;n.uniform3iv(this.addr,e),Dt(t,e)}}function hx(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Lt(t,e))return;n.uniform4iv(this.addr,e),Dt(t,e)}}function ux(n,e){let t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function fx(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Lt(t,e))return;n.uniform2uiv(this.addr,e),Dt(t,e)}}function dx(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Lt(t,e))return;n.uniform3uiv(this.addr,e),Dt(t,e)}}function px(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Lt(t,e))return;n.uniform4uiv(this.addr,e),Dt(t,e)}}function Ll(n){return n.version===0&&(n.compareFunction=fh,n.needsUpdate=!0),n}function mx(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?r=Ll(ud):r=hd,t.setTexture2D(e||r,s)}function gx(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture3D(e||pd,s)}function xx(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_CUBE_SHADOW?r=Ll(fd):r=md,t.setTextureCube(e||r,s)}function _x(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture2DArray(e||dd,s)}function yx(n){switch(n){case 5126:return ex;case 35664:return tx;case 35665:return nx;case 35666:return ix;case 35674:return sx;case 35675:return rx;case 35676:return ax;case 5124:case 35670:return ox;case 35667:case 35671:return lx;case 35668:case 35672:return cx;case 35669:case 35673:return hx;case 5125:return ux;case 36294:return fx;case 36295:return dx;case 36296:return px;case 35678:case 36198:case 36298:case 36306:case 35682:return mx;case 35679:case 36299:case 36307:return gx;case 35680:case 36300:case 36308:case 36293:return xx;case 36289:case 36303:case 36311:case 36292:return _x}}function vx(n,e){n.uniform1fv(this.addr,e)}function Mx(n,e){let t=rr(e,this.size,2);n.uniform2fv(this.addr,t)}function bx(n,e){let t=rr(e,this.size,3);n.uniform3fv(this.addr,t)}function Sx(n,e){let t=rr(e,this.size,4);n.uniform4fv(this.addr,t)}function wx(n,e){let t=rr(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function Tx(n,e){let t=rr(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function Ex(n,e){let t=rr(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function Ax(n,e){n.uniform1iv(this.addr,e)}function Rx(n,e){n.uniform2iv(this.addr,e)}function Cx(n,e){n.uniform3iv(this.addr,e)}function Ix(n,e){n.uniform4iv(this.addr,e)}function Px(n,e){n.uniform1uiv(this.addr,e)}function Lx(n,e){n.uniform2uiv(this.addr,e)}function Dx(n,e){n.uniform3uiv(this.addr,e)}function Nx(n,e){n.uniform4uiv(this.addr,e)}function Ux(n,e,t){let i=this.cache,s=e.length,r=Pl(t,s);Lt(i,r)||(n.uniform1iv(this.addr,r),Dt(i,r));let a;this.type===n.SAMPLER_2D_SHADOW?a=Ll(ud):a=hd;for(let o=0;o!==s;++o)t.setTexture2D(e[o]||a,r[o])}function Fx(n,e,t){let i=this.cache,s=e.length,r=Pl(t,s);Lt(i,r)||(n.uniform1iv(this.addr,r),Dt(i,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||pd,r[a])}function Ox(n,e,t){let i=this.cache,s=e.length,r=Pl(t,s);Lt(i,r)||(n.uniform1iv(this.addr,r),Dt(i,r));let a;this.type===n.SAMPLER_CUBE_SHADOW?a=Ll(fd):a=md;for(let o=0;o!==s;++o)t.setTextureCube(e[o]||a,r[o])}function Bx(n,e,t){let i=this.cache,s=e.length,r=Pl(t,s);Lt(i,r)||(n.uniform1iv(this.addr,r),Dt(i,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||dd,r[a])}function zx(n){switch(n){case 5126:return vx;case 35664:return Mx;case 35665:return bx;case 35666:return Sx;case 35674:return wx;case 35675:return Tx;case 35676:return Ex;case 5124:case 35670:return Ax;case 35667:case 35671:return Rx;case 35668:case 35672:return Cx;case 35669:case 35673:return Ix;case 5125:return Px;case 36294:return Lx;case 36295:return Dx;case 36296:return Nx;case 35678:case 36198:case 36298:case 36306:case 35682:return Ux;case 35679:case 36299:case 36307:return Fx;case 35680:case 36300:case 36308:case 36293:return Ox;case 36289:case 36303:case 36311:case 36292:return Bx}}var Eh=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=yx(t.type)}},Ah=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=zx(t.type)}},Rh=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,t[o.id],i)}}},wh=/(\w+)(\])?(\[|\.)?/g;function Zf(n,e){n.seq.push(e),n.map[e.id]=e}function kx(n,e,t){let i=n.name,s=i.length;for(wh.lastIndex=0;;){let r=wh.exec(i),a=wh.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){Zf(t,c===void 0?new Eh(o,n,e):new Ah(o,n,e));break}else{let d=t.map[o];d===void 0&&(d=new Rh(o),Zf(t,d)),t=d}}}var sr=class{constructor(e,t){this.seq=[],this.map={};let i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<i;++a){let o=e.getActiveUniform(t,a),l=e.getUniformLocation(t,o.name);kx(o,l,this)}let s=[],r=[];for(let a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,i,s){let r=this.map[t];r!==void 0&&r.setValue(e,i,s)}setOptional(e,t,i){let s=t[i];s!==void 0&&this.setValue(e,i,s)}static upload(e,t,i,s){for(let r=0,a=t.length;r!==a;++r){let o=t[r],l=i[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,t){let i=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&i.push(a)}return i}};function Jf(n,e,t){let i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}var Hx=37297,Gx=0;function Vx(n,e){let t=n.split(`
`),i=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let o=a+1;i.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return i.join(`
`)}var Kf=new He;function Wx(n){je._getMatrix(Kf,je.workingColorSpace,n);let e=`mat3( ${Kf.elements.map(t=>t.toFixed(4))} )`;switch(je.getTransfer(n)){case Cr:return[e,"LinearTransferOETF"];case at:return[e,"sRGBTransferOETF"];default:return Be("WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function $f(n,e,t){let i=n.getShaderParameter(e,n.COMPILE_STATUS),r=(n.getShaderInfoLog(e)||"").trim();if(i&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+Vx(n.getShaderSource(e),o)}else return r}function Xx(n,e){let t=Wx(e);return[`vec4 ${n}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var qx={[Kc]:"Linear",[$c]:"Reinhard",[jc]:"Cineon",[ta]:"ACESFilmic",[eh]:"AgX",[th]:"Neutral",[Qc]:"Custom"};function Yx(n,e){let t=qx[e];return t===void 0?(Be("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+n+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Rl=new z;function Zx(){je.getLuminanceCoefficients(Rl);let n=Rl.x.toFixed(4),e=Rl.y.toFixed(4),t=Rl.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Jx(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ha).join(`
`)}function Kx(n){let e=[];for(let t in n){let i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function $x(n,e){let t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=n.getActiveAttrib(e,s),a=r.name,o=1;r.type===n.FLOAT_MAT2&&(o=2),r.type===n.FLOAT_MAT3&&(o=3),r.type===n.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:n.getAttribLocation(e,a),locationSize:o}}return t}function ha(n){return n!==""}function jf(n,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function Qf(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var jx=/^[ \t]*#include +<([\w\d./]+)>/gm;function Ch(n){return n.replace(jx,Qx)}function Qx(n,e){let t=Ze[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return Ch(t)}var e_=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function ed(n){return n.replace(e_,t_)}function t_(n,e,t,i){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function td(n){let e=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?e+=`
#define HIGH_PRECISION`:n.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}var n_={[Qr]:"SHADOWMAP_TYPE_PCF",[tr]:"SHADOWMAP_TYPE_VSM"};function i_(n){return n_[n.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var s_={[nr]:"ENVMAP_MODE_REFRACTION"};function r_(n){return n.envMap===!1?"ENVMAP_MODE_REFLECTION":s_[n.envMapMode]||"ENVMAP_MODE_REFLECTION"}var a_={[zo]:"ENVMAP_BLENDING_MULTIPLY",[gf]:"ENVMAP_BLENDING_MIX",[xf]:"ENVMAP_BLENDING_ADD"};function o_(n){return n.envMap===!1?"ENVMAP_BLENDING_NONE":a_[n.combine]||"ENVMAP_BLENDING_NONE"}function l_(n,e,t,i){let s=n.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,l=i_(t),c=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",u=r_(t),d=o_(t),f=Jx(t),p=Kx(r),x=s.createProgram(),M,g,m=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(M=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p].filter(ha).join(`
`),M.length>0&&(M+=`
`),g=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p].filter(ha).join(`
`),g.length>0&&(g+=`
`)):(M=[td(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+u:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ha).join(`
`),g=[td(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+u:"",t.envMap?"#define "+d:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==ni?"#define TONE_MAPPING":"",t.toneMapping!==ni?Ze.tonemapping_pars_fragment:"",t.toneMapping!==ni?Yx("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Ze.colorspace_pars_fragment,Xx("linearToOutputTexel",t.outputColorSpace),Zx(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(ha).join(`
`)),a=Ch(a),a=jf(a,t),a=Qf(a,t),o=Ch(o),o=jf(o,t),o=Qf(o,t),a=ed(a),o=ed(o),t.isRawShaderMaterial!==!0&&(m=`#version 300 es
`,M=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+M,g=["#define varying in",t.glslVersion===ph?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===ph?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);let b=m+M+a,C=m+g+o,w=Jf(s,s.VERTEX_SHADER,b),R=Jf(s,s.FRAGMENT_SHADER,C);s.attachShader(x,w),s.attachShader(x,R),t.index0AttributeName!==void 0?s.bindAttribLocation(x,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(x,0,"position"),s.linkProgram(x);function A(N){if(n.debug.checkShaderErrors){let O=s.getProgramInfoLog(x)||"",k=s.getShaderInfoLog(w)||"",Z=s.getShaderInfoLog(R)||"",L=O.trim(),J=k.trim(),$=Z.trim(),K=!0,se=!0;if(s.getProgramParameter(x,s.LINK_STATUS)===!1)if(K=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,x,w,R);else{let q=$f(s,w,"vertex"),E=$f(s,R,"fragment");ke("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(x,s.VALIDATE_STATUS)+`

Material Name: `+N.name+`
Material Type: `+N.type+`

Program Info Log: `+L+`
`+q+`
`+E)}else L!==""?Be("WebGLProgram: Program Info Log:",L):(J===""||$==="")&&(se=!1);se&&(N.diagnostics={runnable:K,programLog:L,vertexShader:{log:J,prefix:M},fragmentShader:{log:$,prefix:g}})}s.deleteShader(w),s.deleteShader(R),_=new sr(s,x),S=$x(s,x)}let _;this.getUniforms=function(){return _===void 0&&A(this),_};let S;this.getAttributes=function(){return S===void 0&&A(this),S};let B=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return B===!1&&(B=s.getProgramParameter(x,Hx)),B},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(x),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Gx++,this.cacheKey=e,this.usedTimes=1,this.program=x,this.vertexShader=w,this.fragmentShader=R,this}var c_=0,Ih=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,i){let s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(i)===!1&&(s.add(i),i.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){let t=this.shaderCache,i=t.get(e);return i===void 0&&(i=new Ph(e),t.set(e,i)),i}},Ph=class{constructor(e){this.id=c_++,this.code=e,this.usedTimes=0}};function h_(n){return n===Gi||n===oa||n===la}function u_(n,e,t,i,s,r){let a=new Nr,o=new Ih,l=new Set,c=[],u=new Map,d=i.logarithmicDepthBuffer,f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function p(_){return l.add(_),_===0?"uv":`uv${_}`}function x(_,S,B,N,O,k){let Z=N.fog,L=O.geometry,J=_.isMeshStandardMaterial||_.isMeshLambertMaterial||_.isMeshPhongMaterial?N.environment:null,$=_.isMeshStandardMaterial||_.isMeshLambertMaterial&&!_.envMap||_.isMeshPhongMaterial&&!_.envMap,K=e.get(_.envMap||J,$),se=f[_.type],q=i.precision;_.precision!==null&&(q=i.getMaxPrecision(_.precision),q!==_.precision&&Be("WebGLProgram.getParameters:",_.precision,"not supported, using",q,"instead."));let E=L.morphAttributes.position||L.morphAttributes.normal||L.morphAttributes.color,P=E!==void 0?E.length:0,U=0;L.morphAttributes.position!==void 0&&(U=1),L.morphAttributes.normal!==void 0&&(U=2),L.morphAttributes.color!==void 0&&(U=3);let X,W,Q,oe;if(se){let ve=si[se];X=ve.vertexShader,W=ve.fragmentShader}else{X=_.vertexShader,W=_.fragmentShader;let ve=o.getVertexShaderStage(_),lt=o.getFragmentShaderStage(_);o.update(_,ve,lt),Q=ve.id,oe=lt.id}let Te=n.getRenderTarget(),he=n.state.buffers.depth.getReversed(),le=O.isInstancedMesh===!0,Ae=O.isBatchedMesh===!0,me=!!_.map,Oe=!!_.matcap,ot=!!K,qe=ot&&K.isPMREMTexture===!0,kt=!!_.aoMap,It=!!_.lightMap,sn=!!_.bumpMap&&_.wireframe===!1,St=!!_.normalMap,$n=!!_.displacementMap,Nt=!!_.emissiveMap,_n=!!_.metalnessMap,yn=!!_.roughnessMap,vn=_.anisotropy>0,F=_.clearcoat>0,Mn=_.diffuseRoughness>0,vt=_.dispersion>0,Mt=_.retroreflectivity>0,ye=_.iridescence>0,Pt=_.sheen>0,Ue=_.transmission>0,Ge=vn&&!!_.anisotropyMap,T=F&&!!_.clearcoatMap,y=F&&!!_.clearcoatNormalMap,G=F&&!!_.clearcoatRoughnessMap,re=Mn&&!!_.diffuseRoughnessMap,ie=ye&&!!_.iridescenceMap,ue=ye&&!!_.iridescenceThicknessMap,xe=Pt&&!!_.sheenColorMap,ee=Pt&&!!_.sheenRoughnessMap,te=!!_.specularMap,de=!!_.specularColorMap,I=!!_.specularIntensityMap,ne=Ue&&!!_.transmissionMap,j=Ue&&!!_.thicknessMap,pe=!!_.gradientMap,ce=!!_.alphaMap,fe=_.alphaTest>0,Le=!!_.alphaHash,Ye=!!_.extensions,ae=ni;_.toneMapped&&(Te===null||Te.isXRRenderTarget===!0)&&(ae=n.toneMapping);let Ne=qe?K.isCompressedCubeTexture?K.image[0].mipmaps:K.mipmaps:null,Xe={shaderID:se,shaderType:_.type,shaderName:_.name,vertexShader:X,fragmentShader:W,defines:_.defines,customVertexShaderID:Q,customFragmentShaderID:oe,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:q,batching:Ae,batchingColor:Ae&&O._colorsTexture!==null,instancing:le,instancingColor:le&&O.instanceColor!==null,instancingMorph:le&&O.morphTexture!==null,outputColorSpace:Te===null?n.outputColorSpace:Te.isXRRenderTarget===!0?Te.texture.colorSpace:je.workingColorSpace,alphaToCoverage:!!_.alphaToCoverage,map:me,matcap:Oe,envMap:ot,envMapMode:ot&&K.mapping,envMapPMREM:qe,envMapMaxLod:qe?Ne.length-1:null,envMapSize:qe?Ne[0].width:null,aoMap:kt,lightMap:It,bumpMap:sn,normalMap:St,displacementMap:$n,emissiveMap:Nt,normalMapObjectSpace:St&&_.normalMapType===vf,normalMapTangentSpace:St&&_.normalMapType===Tl,packedNormalMap:St&&_.normalMapType===Tl&&h_(_.normalMap.format),metalnessMap:_n,roughnessMap:yn,anisotropy:vn,anisotropyMap:Ge,clearcoat:F,clearcoatMap:T,clearcoatNormalMap:y,clearcoatRoughnessMap:G,diffuseRoughness:Mn,diffuseRoughnessMap:re,dispersion:vt,retroreflection:Mt,iridescence:ye,iridescenceMap:ie,iridescenceThicknessMap:ue,sheen:Pt,sheenColorMap:xe,sheenRoughnessMap:ee,specularMap:te,specularColorMap:de,specularIntensityMap:I,transmission:Ue,transmissionMap:ne,thicknessMap:j,gradientMap:pe,opaque:_.transparent===!1&&_.blending===Hi&&_.alphaToCoverage===!1,alphaMap:ce,alphaTest:fe,alphaHash:Le,combine:_.combine,mapUv:me&&p(_.map.channel),aoMapUv:kt&&p(_.aoMap.channel),lightMapUv:It&&p(_.lightMap.channel),bumpMapUv:sn&&p(_.bumpMap.channel),normalMapUv:St&&p(_.normalMap.channel),displacementMapUv:$n&&p(_.displacementMap.channel),emissiveMapUv:Nt&&p(_.emissiveMap.channel),metalnessMapUv:_n&&p(_.metalnessMap.channel),roughnessMapUv:yn&&p(_.roughnessMap.channel),anisotropyMapUv:Ge&&p(_.anisotropyMap.channel),clearcoatMapUv:T&&p(_.clearcoatMap.channel),clearcoatNormalMapUv:y&&p(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:G&&p(_.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:re&&p(_.diffuseRoughnessMap.channel),iridescenceMapUv:ie&&p(_.iridescenceMap.channel),iridescenceThicknessMapUv:ue&&p(_.iridescenceThicknessMap.channel),sheenColorMapUv:xe&&p(_.sheenColorMap.channel),sheenRoughnessMapUv:ee&&p(_.sheenRoughnessMap.channel),specularMapUv:te&&p(_.specularMap.channel),specularColorMapUv:de&&p(_.specularColorMap.channel),specularIntensityMapUv:I&&p(_.specularIntensityMap.channel),transmissionMapUv:ne&&p(_.transmissionMap.channel),thicknessMapUv:j&&p(_.thicknessMap.channel),alphaMapUv:ce&&p(_.alphaMap.channel),vertexTangents:!!L.attributes.tangent&&(St||vn),vertexNormals:!!L.attributes.normal,vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!L.attributes.color&&L.attributes.color.itemSize===4,pointsUvs:O.isPoints===!0&&!!L.attributes.uv&&(me||ce),fog:!!Z,useFog:_.fog===!0,fogExp2:!!Z&&Z.isFogExp2,flatShading:_.wireframe===!1&&(_.flatShading===!0||L.attributes.normal===void 0&&St===!1&&(_.isMeshLambertMaterial||_.isMeshPhongMaterial||_.isMeshStandardMaterial||_.isMeshPhysicalMaterial)),sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:he,skinning:O.isSkinnedMesh===!0,hasPositionAttribute:L.attributes.position!==void 0,morphTargets:L.morphAttributes.position!==void 0,morphNormals:L.morphAttributes.normal!==void 0,morphColors:L.morphAttributes.color!==void 0,morphTargetsCount:P,morphTextureStride:U,numSunLights:S.sun.length,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numSunLightShadows:S.sunShadowMap.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbes:S.numLightProbes,numLightProbeGrids:k.filter(ve=>ve.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:_.dithering,shadowMapEnabled:n.shadowMap.enabled&&B.length>0,shadowMapType:n.shadowMap.type,toneMapping:ae,decodeVideoTexture:me&&_.map.isVideoTexture===!0&&je.getTransfer(_.map.colorSpace)===at,decodeVideoTextureEmissive:Nt&&_.emissiveMap.isVideoTexture===!0&&je.getTransfer(_.emissiveMap.colorSpace)===at,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===An,flipSided:_.side===en,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:Ye&&_.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ye&&_.extensions.multiDraw===!0||Ae)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return Xe.vertexUv1s=l.has(1),Xe.vertexUv2s=l.has(2),Xe.vertexUv3s=l.has(3),l.clear(),Xe}function M(_){let S=[];if(_.shaderID?S.push(_.shaderID):(S.push(_.customVertexShaderID),S.push(_.customFragmentShaderID)),_.defines!==void 0)for(let B in _.defines)S.push(B),S.push(_.defines[B]);return _.isRawShaderMaterial===!1&&(g(S,_),m(S,_),S.push(n.outputColorSpace)),S.push(_.customProgramCacheKey),S.join()}function g(_,S){_.push(S.precision),_.push(S.outputColorSpace),_.push(S.envMapMode),_.push(S.envMapPMREM),_.push(S.envMapMaxLod),_.push(S.envMapSize),_.push(S.mapUv),_.push(S.alphaMapUv),_.push(S.lightMapUv),_.push(S.aoMapUv),_.push(S.bumpMapUv),_.push(S.normalMapUv),_.push(S.displacementMapUv),_.push(S.emissiveMapUv),_.push(S.metalnessMapUv),_.push(S.roughnessMapUv),_.push(S.anisotropyMapUv),_.push(S.clearcoatMapUv),_.push(S.clearcoatNormalMapUv),_.push(S.clearcoatRoughnessMapUv),_.push(S.diffuseRoughnessMapUv),_.push(S.iridescenceMapUv),_.push(S.iridescenceThicknessMapUv),_.push(S.sheenColorMapUv),_.push(S.sheenRoughnessMapUv),_.push(S.specularMapUv),_.push(S.specularColorMapUv),_.push(S.specularIntensityMapUv),_.push(S.transmissionMapUv),_.push(S.thicknessMapUv),_.push(S.combine),_.push(S.fogExp2),_.push(S.sizeAttenuation),_.push(S.morphTargetsCount),_.push(S.numSunLights),_.push(S.numDirLights),_.push(S.numPointLights),_.push(S.numSpotLights),_.push(S.numSpotLightMaps),_.push(S.numHemiLights),_.push(S.numRectAreaLights),_.push(S.numSunLightShadows),_.push(S.numDirLightShadows),_.push(S.numPointLightShadows),_.push(S.numSpotLightShadows),_.push(S.numSpotLightShadowsWithMaps),_.push(S.numLightProbes),_.push(S.numLightProbeGrids),_.push(S.shadowMapType),_.push(S.toneMapping),_.push(S.numClippingPlanes),_.push(S.numClipIntersection),_.push(S.depthPacking)}function m(_,S){a.disableAll(),S.instancing&&a.enable(0),S.instancingColor&&a.enable(1),S.instancingMorph&&a.enable(2),S.matcap&&a.enable(3),S.envMap&&a.enable(4),S.normalMapObjectSpace&&a.enable(5),S.normalMapTangentSpace&&a.enable(6),S.clearcoat&&a.enable(7),S.iridescence&&a.enable(8),S.alphaTest&&a.enable(9),S.vertexColors&&a.enable(10),S.vertexAlphas&&a.enable(11),S.vertexUv1s&&a.enable(12),S.vertexUv2s&&a.enable(13),S.vertexUv3s&&a.enable(14),S.vertexTangents&&a.enable(15),S.anisotropy&&a.enable(16),S.alphaHash&&a.enable(17),S.batching&&a.enable(18),S.dispersion&&a.enable(19),S.retroreflection&&a.enable(24),S.diffuseRoughness&&a.enable(25),S.batchingColor&&a.enable(20),S.gradientMap&&a.enable(21),S.packedNormalMap&&a.enable(22),S.vertexNormals&&a.enable(23),_.push(a.mask),a.disableAll(),S.fog&&a.enable(0),S.useFog&&a.enable(1),S.flatShading&&a.enable(2),S.logarithmicDepthBuffer&&a.enable(3),S.reversedDepthBuffer&&a.enable(4),S.skinning&&a.enable(5),S.morphTargets&&a.enable(6),S.morphNormals&&a.enable(7),S.morphColors&&a.enable(8),S.premultipliedAlpha&&a.enable(9),S.shadowMapEnabled&&a.enable(10),S.doubleSided&&a.enable(11),S.flipSided&&a.enable(12),S.useDepthPacking&&a.enable(13),S.dithering&&a.enable(14),S.transmission&&a.enable(15),S.sheen&&a.enable(16),S.opaque&&a.enable(17),S.pointsUvs&&a.enable(18),S.decodeVideoTexture&&a.enable(19),S.decodeVideoTextureEmissive&&a.enable(20),S.alphaToCoverage&&a.enable(21),S.numLightProbeGrids>0&&a.enable(22),S.hasPositionAttribute&&a.enable(23),_.push(a.mask)}function b(_){let S=f[_.type],B;if(S){let N=si[S];B=Ff.clone(N.uniforms)}else B=_.uniforms;return B}function C(_,S){let B=u.get(S);return B!==void 0?++B.usedTimes:(B=new l_(n,S,_,s),c.push(B),u.set(S,B)),B}function w(_){if(--_.usedTimes===0){let S=c.indexOf(_);c[S]=c[c.length-1],c.pop(),u.delete(_.cacheKey),_.destroy()}}function R(_){o.remove(_)}function A(){o.dispose()}return{getParameters:x,getProgramCacheKey:M,getUniforms:b,acquireProgram:C,releaseProgram:w,releaseShaderCache:R,programs:c,dispose:A}}function f_(){let n=new WeakMap;function e(a){return n.has(a)}function t(a){let o=n.get(a);return o===void 0&&(o={},n.set(a,o)),o}function i(a){n.delete(a)}function s(a,o,l){n.get(a)[o]=l}function r(){n=new WeakMap}return{has:e,get:t,remove:i,update:s,dispose:r}}function d_(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.materialVariant!==e.materialVariant?n.materialVariant-e.materialVariant:n.z!==e.z?n.z-e.z:n.id-e.id}function nd(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function id(){let n=[],e=0,t=[],i=[],s=[];function r(){e=0,t.length=0,i.length=0,s.length=0}function a(f){let p=0;return f.isInstancedMesh&&(p+=2),f.isSkinnedMesh&&(p+=1),p}function o(f,p,x,M,g,m){let b=n[e];return b===void 0?(b={id:f.id,object:f,geometry:p,material:x,materialVariant:a(f),groupOrder:M,renderOrder:f.renderOrder,z:g,group:m},n[e]=b):(b.id=f.id,b.object=f,b.geometry=p,b.material=x,b.materialVariant=a(f),b.groupOrder=M,b.renderOrder=f.renderOrder,b.z=g,b.group=m),e++,b}function l(f,p,x,M,g,m,b){b.reversedDepth===!0&&(g=-g);let C=o(f,p,x,M,g,m);x.transmission>0?i.push(C):x.transparent===!0?s.push(C):t.push(C)}function c(f,p,x,M,g,m){let b=o(f,p,x,M,g,m);x.transmission>0?i.unshift(b):x.transparent===!0?s.unshift(b):t.unshift(b)}function u(f,p){t.length>1&&t.sort(f||d_),i.length>1&&i.sort(p||nd),s.length>1&&s.sort(p||nd)}function d(){for(let f=e,p=n.length;f<p;f++){let x=n[f];if(x.id===null)break;x.id=null,x.object=null,x.geometry=null,x.material=null,x.group=null}}return{opaque:t,transmissive:i,transparent:s,init:r,push:l,unshift:c,finish:d,sort:u}}function p_(){let n=new WeakMap;function e(i,s){let r=n.get(i),a;return r===void 0?(a=new id,n.set(i,[a])):s>=r.length?(a=new id,r.push(a)):a=r[s],a}function t(){n=new WeakMap}return{get:e,dispose:t}}function m_(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new z,color:new ze};break;case"SpotLight":t={position:new z,direction:new z,color:new ze,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new z,color:new ze,distance:0,decay:0};break;case"HemisphereLight":t={direction:new z,skyColor:new ze,groundColor:new ze};break;case"RectAreaLight":t={color:new ze,position:new z,halfWidth:new z,halfHeight:new z};break}return n[e.id]=t,t}}}function g_(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new We};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new We};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new We,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}var x_=0;function __(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function y_(n){let e=new m_,t=g_(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new z);let s=new z,r=new ct,a=new ct;function o(c){let u=0,d=0,f=0;for(let k=0;k<9;k++)i.probe[k].set(0,0,0);let p=0,x=0,M=0,g=0,m=0,b=0,C=0,w=0,R=0,A=0,_=0,S=0,B=0,N=0;c.sort(__);for(let k=0,Z=c.length;k<Z;k++){let L=c[k],J=L.color,$=L.intensity,K=L.distance,se=null;if(L.shadow&&L.shadow.map&&(L.shadow.map.texture.format===Gi?se=L.shadow.map.texture:se=L.shadow.map.depthTexture||L.shadow.map.texture),L.isAmbientLight)u+=J.r*$,d+=J.g*$,f+=J.b*$;else if(L.isLightProbe){for(let q=0;q<9;q++)i.probe[q].addScaledVector(L.sh.coefficients[q],$);N++}else if(L.isSunLight){let q=e.get(L);if(q.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){let E=L.shadow,P=t.get(L);P.shadowIntensity=E.intensity,P.shadowBias=E.bias,P.shadowNormalBias=E.normalBias,P.shadowRadius=E.radius,P.shadowMapSize.copy(E.mapSize).multiply(E.getFrameExtents()),i.sunShadow[x]=P,i.sunShadowMap[x]=se;let U=E.getViewportCount();for(let X=0;X<U;X++)i.sunShadowMatrix[M+X]=E.getMatrix(X),i.sunShadowCascade[M+X]=E._cascadeData[X];M+=U,x++}i.sun[p]=q,p++}else if(L.isDirectionalLight){let q=e.get(L);if(q.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){let E=L.shadow,P=t.get(L);P.shadowIntensity=E.intensity,P.shadowBias=E.bias,P.shadowNormalBias=E.normalBias,P.shadowRadius=E.radius,P.shadowMapSize=E.mapSize,i.directionalShadow[g]=P,i.directionalShadowMap[g]=se,i.directionalShadowMatrix[g]=L.shadow.matrix,R++}i.directional[g]=q,g++}else if(L.isSpotLight){let q=e.get(L);q.position.setFromMatrixPosition(L.matrixWorld),q.color.copy(J).multiplyScalar($),q.distance=K,q.coneCos=Math.cos(L.angle),q.penumbraCos=Math.cos(L.angle*(1-L.penumbra)),q.decay=L.decay,i.spot[b]=q;let E=L.shadow;if(L.map&&(i.spotLightMap[S]=L.map,S++,E.updateMatrices(L),L.castShadow&&B++),i.spotLightMatrix[b]=E.matrix,L.castShadow){let P=t.get(L);P.shadowIntensity=E.intensity,P.shadowBias=E.bias,P.shadowNormalBias=E.normalBias,P.shadowRadius=E.radius,P.shadowMapSize=E.mapSize,i.spotShadow[b]=P,i.spotShadowMap[b]=se,_++}b++}else if(L.isRectAreaLight){let q=e.get(L);q.color.copy(J).multiplyScalar($),q.halfWidth.set(L.width*.5,0,0),q.halfHeight.set(0,L.height*.5,0),i.rectArea[C]=q,C++}else if(L.isPointLight){let q=e.get(L);if(q.color.copy(L.color).multiplyScalar(L.intensity),q.distance=L.distance,q.decay=L.decay,L.castShadow){let E=L.shadow,P=t.get(L);P.shadowIntensity=E.intensity,P.shadowBias=E.bias,P.shadowNormalBias=E.normalBias,P.shadowRadius=E.radius,P.shadowMapSize=E.mapSize,P.shadowCameraNear=E.camera.near,P.shadowCameraFar=E.camera.far,i.pointShadow[m]=P,i.pointShadowMap[m]=se,i.pointShadowMatrix[m]=L.shadow.matrix,A++}i.point[m]=q,m++}else if(L.isHemisphereLight){let q=e.get(L);q.skyColor.copy(L.color).multiplyScalar($),q.groundColor.copy(L.groundColor).multiplyScalar($),i.hemi[w]=q,w++}}C>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=Me.LTC_FLOAT_1,i.rectAreaLTC2=Me.LTC_FLOAT_2):(i.rectAreaLTC1=Me.LTC_HALF_1,i.rectAreaLTC2=Me.LTC_HALF_2)),i.ambient[0]=u,i.ambient[1]=d,i.ambient[2]=f;let O=i.hash;(O.sunLength!==p||O.directionalLength!==g||O.pointLength!==m||O.spotLength!==b||O.rectAreaLength!==C||O.hemiLength!==w||O.numSunShadows!==x||O.numDirectionalShadows!==R||O.numPointShadows!==A||O.numSpotShadows!==_||O.numSpotMaps!==S||O.numLightProbes!==N)&&(i.sun.length=p,i.directional.length=g,i.spot.length=b,i.rectArea.length=C,i.point.length=m,i.hemi.length=w,i.sunShadow.length=x,i.sunShadowMap.length=x,i.sunShadowMatrix.length=M,i.sunShadowCascade.length=M,i.directionalShadow.length=R,i.directionalShadowMap.length=R,i.directionalShadowMatrix.length=R,i.pointShadow.length=A,i.pointShadowMap.length=A,i.pointShadowMatrix.length=A,i.spotShadow.length=_,i.spotShadowMap.length=_,i.spotLightMatrix.length=_+S-B,i.spotLightMap.length=S,i.numSpotLightShadowsWithMaps=B,i.numLightProbes=N,O.sunLength=p,O.directionalLength=g,O.pointLength=m,O.spotLength=b,O.rectAreaLength=C,O.hemiLength=w,O.numSunShadows=x,O.numDirectionalShadows=R,O.numPointShadows=A,O.numSpotShadows=_,O.numSpotMaps=S,O.numLightProbes=N,i.version=x_++)}function l(c,u){let d=0,f=0,p=0,x=0,M=0,g=0,m=u.matrixWorldInverse;for(let b=0,C=c.length;b<C;b++){let w=c[b];if(w.isSunLight){let R=i.sun[d];R.direction.setFromMatrixPosition(w.matrixWorld),R.direction.transformDirection(m),d++}else if(w.isDirectionalLight){let R=i.directional[f];R.direction.setFromMatrixPosition(w.matrixWorld),s.setFromMatrixPosition(w.target.matrixWorld),R.direction.sub(s),R.direction.transformDirection(m),f++}else if(w.isSpotLight){let R=i.spot[x];R.position.setFromMatrixPosition(w.matrixWorld),R.position.applyMatrix4(m),R.direction.setFromMatrixPosition(w.matrixWorld),s.setFromMatrixPosition(w.target.matrixWorld),R.direction.sub(s),R.direction.transformDirection(m),x++}else if(w.isRectAreaLight){let R=i.rectArea[M];R.position.setFromMatrixPosition(w.matrixWorld),R.position.applyMatrix4(m),a.identity(),r.copy(w.matrixWorld),r.premultiply(m),a.extractRotation(r),R.halfWidth.set(w.width*.5,0,0),R.halfHeight.set(0,w.height*.5,0),R.halfWidth.applyMatrix4(a),R.halfHeight.applyMatrix4(a),M++}else if(w.isPointLight){let R=i.point[p];R.position.setFromMatrixPosition(w.matrixWorld),R.position.applyMatrix4(m),p++}else if(w.isHemisphereLight){let R=i.hemi[g];R.direction.setFromMatrixPosition(w.matrixWorld),R.direction.transformDirection(m),g++}}}return{setup:o,setupView:l,state:i}}function sd(n){let e=new y_(n),t=[],i=[],s=[];function r(d){u.camera=d,t.length=0,i.length=0,s.length=0}function a(d){d.isLightProbeGrid?s.push(d):t.push(d)}function o(d){i.push(d)}function l(){e.setup(t),s.sort((d,f)=>d.priority-f.priority||d.id-f.id)}function c(d){e.setupView(t,d)}let u={lightsArray:t,shadowsArray:i,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:u,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function v_(n){let e=new WeakMap;function t(s,r=0){let a=e.get(s),o;return a===void 0?(o=new sd(n),e.set(s,[o])):r>=a.length?(o=new sd(n),a.push(o)):o=a[r],o}function i(){e=new WeakMap}return{get:t,dispose:i}}var M_=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,b_=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,S_=[new z(1,0,0),new z(-1,0,0),new z(0,1,0),new z(0,-1,0),new z(0,0,1),new z(0,0,-1)],w_=[new z(0,-1,0),new z(0,-1,0),new z(0,0,1),new z(0,0,-1),new z(0,-1,0),new z(0,-1,0)],rd=new ct,ca=new z,Th=new z;function T_(n,e,t){let i=new Fi,s=new We,r=new We,a=new bt,o=new wo,l=new To,c={},u=t.maxTextureSize,d={[ki]:en,[en]:ki,[An]:An},f=new ti({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new We},radius:{value:4}},vertexShader:M_,fragmentShader:b_}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let x=new zt;x.setAttribute("position",new kn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let M=new mt(x,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Qr;let m=this.type;this.render=function(A,_,S){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||A.length===0)return;this.type===Bo&&(Be("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Qr);let B=n.getRenderTarget(),N=n.getActiveCubeFace(),O=n.getActiveMipmapLevel(),k=n.state;k.setBlending(cs),k.buffers.depth.getReversed()===!0?k.buffers.color.setClear(0,0,0,0):k.buffers.color.setClear(1,1,1,1),k.buffers.depth.setTest(!0),k.setScissorTest(!1);let Z=m!==this.type;Z&&_.traverse(function(L){L.material&&(Array.isArray(L.material)?L.material.forEach(J=>J.needsUpdate=!0):L.material.needsUpdate=!0)});for(let L=0,J=A.length;L<J;L++){let $=A[L],K=$.shadow;if(K===void 0){Be("WebGLShadowMap:",$,"has no shadow.");continue}if(K.autoUpdate===!1&&K.needsUpdate===!1)continue;s.copy(K.mapSize);let se=K.getFrameExtents();s.multiply(se),r.copy(K.mapSize),(s.x>u||s.y>u)&&(s.x>u&&(r.x=Math.floor(u/se.x),s.x=r.x*se.x,K.mapSize.x=r.x),s.y>u&&(r.y=Math.floor(u/se.y),s.y=r.y*se.y,K.mapSize.y=r.y));let q=n.state.buffers.depth.getReversed();if(K.camera._reversedDepth=q,K.map===null||Z===!0){if(K.map!==null&&(K.map.depthTexture!==null&&(K.map.depthTexture.dispose(),K.map.depthTexture=null),K.map.dispose()),this.type===tr){if($.isPointLight){Be("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}K.map=new un(s.x,s.y,{format:Gi,type:Xn,minFilter:jt,magFilter:jt,generateMipmaps:!1}),K.map.texture.name=$.name+".shadowMap",K.map.depthTexture=new yi(s.x,s.y,Wn),K.map.depthTexture.name=$.name+".shadowMapDepth",K.map.depthTexture.format=xi,K.map.depthTexture.compareFunction=null,K.map.depthTexture.minFilter=Bt,K.map.depthTexture.magFilter=Bt}else $.isPointLight?(K.map=new ua(s.x),K.map.depthTexture=new Wr(s.x,Vn)):(K.map=new un(s.x,s.y),K.map.depthTexture=new yi(s.x,s.y,Vn)),K.map.depthTexture.name=$.name+".shadowMap",K.map.depthTexture.format=xi,this.type===Qr?(K.map.depthTexture.compareFunction=q?uh:hh,K.map.depthTexture.minFilter=jt,K.map.depthTexture.magFilter=jt):(K.map.depthTexture.compareFunction=null,K.map.depthTexture.minFilter=Bt,K.map.depthTexture.magFilter=Bt);K.camera.updateProjectionMatrix()}K.map.isWebGLCubeRenderTarget!==!0&&(K.map.width!==s.x||K.map.height!==s.y)&&K.map.setSize(s.x,s.y);let E=K.map.isWebGLCubeRenderTarget?6:K.getViewportCount();$.isPointLight!==!0&&K.updateMatrices($,S);let P=(K.camera.layers.mask&4294967294)!==0?K.camera.layers:S.layers;for(let U=0;U<E;U++){let X=K.getCamera(U);if($.isPointLight){let W=K.camera,Q=K.matrix,oe=$.distance||W.far;oe!==W.far&&(W.far=oe,W.updateProjectionMatrix()),ca.setFromMatrixPosition($.matrixWorld),W.position.copy(ca),Th.copy(W.position),Th.add(S_[U]),W.up.copy(w_[U]),W.lookAt(Th),W.updateMatrixWorld(),Q.makeTranslation(-ca.x,-ca.y,-ca.z),rd.multiplyMatrices(W.projectionMatrix,W.matrixWorldInverse),K._frustum.setFromProjectionMatrix(rd,W.coordinateSystem,W.reversedDepth)}if(K.map.isWebGLCubeRenderTarget)n.setRenderTarget(K.map,U),n.clear();else{U===0&&(n.setRenderTarget(K.map),n.clear());let W=K.getViewport(U);a.set(r.x*W.x,r.y*W.y,r.x*W.z,r.y*W.w),k.viewport(a)}i=K.getFrustum(U),w(_,S,X,$,P,this.type)}K.isPointLightShadow!==!0&&this.type===tr&&b(K,S),K.needsUpdate=!1}m=this.type,g.needsUpdate=!1,n.setRenderTarget(B,N,O)};function b(A,_){let S=e.update(M);f.defines.VSM_SAMPLES!==A.blurSamples&&(f.defines.VSM_SAMPLES=A.blurSamples,p.defines.VSM_SAMPLES=A.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),A.mapPass===null?A.mapPass=new un(s.x,s.y,{format:Gi,type:Xn}):(A.mapPass.width!==A.map.width||A.mapPass.height!==A.map.height)&&A.mapPass.setSize(A.map.width,A.map.height),f.uniforms.shadow_pass.value=A.map.depthTexture,f.uniforms.resolution.value.set(A.map.width,A.map.height),f.uniforms.radius.value=A.radius,n.setRenderTarget(A.mapPass),n.clear(),n.renderBufferDirect(_,null,S,f,M,null),p.uniforms.shadow_pass.value=A.mapPass.texture,p.uniforms.resolution.value.set(A.map.width,A.map.height),p.uniforms.radius.value=A.radius,n.setRenderTarget(A.map),n.clear(),n.renderBufferDirect(_,null,S,p,M,null)}function C(A,_,S,B){let N=null,O=S.isPointLight===!0?A.customDistanceMaterial:A.customDepthMaterial;if(O!==void 0)N=O;else if(N=S.isPointLight===!0?l:o,n.localClippingEnabled&&_.clipShadows===!0&&Array.isArray(_.clippingPlanes)&&_.clippingPlanes.length!==0||_.displacementMap&&_.displacementScale!==0||_.alphaMap&&_.alphaTest>0||_.map&&_.alphaTest>0||_.alphaToCoverage===!0){let k=N.uuid,Z=_.uuid,L=c[k];L===void 0&&(L={},c[k]=L);let J=L[Z];J===void 0&&(J=N.clone(),L[Z]=J,_.addEventListener("dispose",R)),N=J}if(N.visible=_.visible,N.wireframe=_.wireframe,B===tr?N.side=_.shadowSide!==null?_.shadowSide:_.side:N.side=_.shadowSide!==null?_.shadowSide:d[_.side],N.alphaMap=_.alphaMap,N.alphaTest=_.alphaToCoverage===!0?.5:_.alphaTest,N.map=_.map,N.clipShadows=_.clipShadows,N.clippingPlanes=_.clippingPlanes,N.clipIntersection=_.clipIntersection,N.displacementMap=_.displacementMap,N.displacementScale=_.displacementScale,N.displacementBias=_.displacementBias,N.wireframeLinewidth=_.wireframeLinewidth,N.linewidth=_.linewidth,S.isPointLight===!0&&N.isMeshDistanceMaterial===!0){let k=n.properties.get(N);k.light=S}return N}function w(A,_,S,B,N,O){if(A.visible===!1)return;if(A.layers.test(N)&&(A.isMesh||A.isLine||A.isPoints)&&(A.castShadow||A.receiveShadow&&O===tr)&&(!A.frustumCulled||A.intersectsFrustum(i))){A.modelViewMatrix.multiplyMatrices(S.matrixWorldInverse,A.matrixWorld);let L=e.update(A),J=A.material;if(Array.isArray(J)){let $=L.groups;for(let K=0,se=$.length;K<se;K++){let q=$[K],E=J[q.materialIndex];if(E&&E.visible){let P=C(A,E,B,O);A.onBeforeShadow(n,A,_,S,L,P,q),n.renderBufferDirect(S,null,L,P,A,q),A.onAfterShadow(n,A,_,S,L,P,q)}}}else if(J.visible){let $=C(A,J,B,O);A.onBeforeShadow(n,A,_,S,L,$,null),n.renderBufferDirect(S,null,L,$,A,null),A.onAfterShadow(n,A,_,S,L,$,null)}}let Z=A.children;for(let L=0,J=Z.length;L<J;L++)w(Z[L],_,S,B,N,O)}function R(A){A.target.removeEventListener("dispose",R);for(let S in c){let B=c[S],N=A.target.uuid;N in B&&(B[N].dispose(),delete B[N])}}}function E_(n,e){function t(){let I=!1,ne=new bt,j=null,pe=new bt(0,0,0,0);return{setMask:function(ce){j!==ce&&!I&&(n.colorMask(ce,ce,ce,ce),j=ce)},setLocked:function(ce){I=ce},setClear:function(ce,fe,Le,Ye,ae){ae===!0&&(ce*=Ye,fe*=Ye,Le*=Ye),ne.set(ce,fe,Le,Ye),pe.equals(ne)===!1&&(n.clearColor(ce,fe,Le,Ye),pe.copy(ne))},reset:function(){I=!1,j=null,pe.set(-1,0,0,0)}}}function i(){let I=!1,ne=!1,j=null,pe=null,ce=null;return{setReversed:function(fe){if(ne!==fe){let Le=e.get("EXT_clip_control");fe?Le.clipControlEXT(Le.LOWER_LEFT_EXT,Le.ZERO_TO_ONE_EXT):Le.clipControlEXT(Le.LOWER_LEFT_EXT,Le.NEGATIVE_ONE_TO_ONE_EXT),ne=fe;let Ye=ce;ce=null,this.setClear(Ye)}},getReversed:function(){return ne},setTest:function(fe){fe?he(n.DEPTH_TEST):le(n.DEPTH_TEST)},setMask:function(fe){j!==fe&&!I&&(n.depthMask(fe),j=fe)},setFunc:function(fe){if(ne&&(fe=If[fe]),pe!==fe){switch(fe){case ro:n.depthFunc(n.NEVER);break;case ao:n.depthFunc(n.ALWAYS);break;case oo:n.depthFunc(n.LESS);break;case Gs:n.depthFunc(n.LEQUAL);break;case lo:n.depthFunc(n.EQUAL);break;case co:n.depthFunc(n.GEQUAL);break;case ho:n.depthFunc(n.GREATER);break;case uo:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}pe=fe}},setLocked:function(fe){I=fe},setClear:function(fe){ce!==fe&&(ce=fe,ne&&(fe=1-fe),n.clearDepth(fe))},reset:function(){I=!1,j=null,pe=null,ce=null,ne=!1}}}function s(){let I=!1,ne=null,j=null,pe=null,ce=null,fe=null,Le=null,Ye=null,ae=null;return{setTest:function(Ne){I||(Ne?he(n.STENCIL_TEST):le(n.STENCIL_TEST))},setMask:function(Ne){ne!==Ne&&!I&&(n.stencilMask(Ne),ne=Ne)},setFunc:function(Ne,Xe,ve){(j!==Ne||pe!==Xe||ce!==ve)&&(n.stencilFunc(Ne,Xe,ve),j=Ne,pe=Xe,ce=ve)},setOp:function(Ne,Xe,ve){(fe!==Ne||Le!==Xe||Ye!==ve)&&(n.stencilOp(Ne,Xe,ve),fe=Ne,Le=Xe,Ye=ve)},setLocked:function(Ne){I=Ne},setClear:function(Ne){ae!==Ne&&(n.clearStencil(Ne),ae=Ne)},reset:function(){I=!1,ne=null,j=null,pe=null,ce=null,fe=null,Le=null,Ye=null,ae=null}}}let r=new t,a=new i,o=new s,l={},c=new WeakMap,u={},d={},f={},p=new WeakMap,x=[],M=null,g=!1,m=null,b=null,C=null,w=null,R=null,A=null,_=null,S=new ze(0,0,0),B=0,N=!1,O=null,k=null,Z=null,L=null,J=null,$=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),K=!1,se=0,q=n.getParameter(n.VERSION);q.indexOf("WebGL")!==-1?(se=parseFloat(/^WebGL (\d)/.exec(q)[1]),K=se>=1):q.indexOf("OpenGL ES")!==-1&&(se=parseFloat(/^OpenGL ES (\d)/.exec(q)[1]),K=se>=2);let E=null,P={},U=n.getParameter(n.SCISSOR_BOX),X=n.getParameter(n.VIEWPORT),W=new bt().fromArray(U),Q=new bt().fromArray(X);function oe(I,ne,j,pe){let ce=new Uint8Array(4),fe=n.createTexture();n.bindTexture(I,fe),n.texParameteri(I,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(I,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Le=0;Le<j;Le++)I===n.TEXTURE_3D||I===n.TEXTURE_2D_ARRAY?n.texImage3D(ne,0,n.RGBA,1,1,pe,0,n.RGBA,n.UNSIGNED_BYTE,ce):n.texImage2D(ne+Le,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,ce);return fe}let Te={};Te[n.TEXTURE_2D]=oe(n.TEXTURE_2D,n.TEXTURE_2D,1),Te[n.TEXTURE_CUBE_MAP]=oe(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),Te[n.TEXTURE_2D_ARRAY]=oe(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),Te[n.TEXTURE_3D]=oe(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),he(n.DEPTH_TEST),a.setFunc(Gs),sn(!1),St(Xc),he(n.CULL_FACE),kt(cs);function he(I){u[I]!==!0&&(n.enable(I),u[I]=!0)}function le(I){u[I]!==!1&&(n.disable(I),u[I]=!1)}function Ae(I,ne){return f[I]!==ne?(n.bindFramebuffer(I,ne),f[I]=ne,I===n.DRAW_FRAMEBUFFER&&(f[n.FRAMEBUFFER]=ne),I===n.FRAMEBUFFER&&(f[n.DRAW_FRAMEBUFFER]=ne),!0):!1}function me(I,ne){let j=x,pe=!1;if(I){j=p.get(ne),j===void 0&&(j=[],p.set(ne,j));let ce=I.textures;if(j.length!==ce.length||j[0]!==n.COLOR_ATTACHMENT0){for(let fe=0,Le=ce.length;fe<Le;fe++)j[fe]=n.COLOR_ATTACHMENT0+fe;j.length=ce.length,pe=!0}}else j[0]!==n.BACK&&(j[0]=n.BACK,pe=!0);pe&&n.drawBuffers(j)}function Oe(I){return M!==I?(n.useProgram(I),M=I,!0):!1}let ot={[hs]:n.FUNC_ADD,[ju]:n.FUNC_SUBTRACT,[Qu]:n.FUNC_REVERSE_SUBTRACT};ot[ef]=n.MIN,ot[tf]=n.MAX;let qe={[nf]:n.ZERO,[sf]:n.ONE,[rf]:n.SRC_COLOR,[Zc]:n.SRC_ALPHA,[uf]:n.SRC_ALPHA_SATURATE,[cf]:n.DST_COLOR,[of]:n.DST_ALPHA,[af]:n.ONE_MINUS_SRC_COLOR,[Jc]:n.ONE_MINUS_SRC_ALPHA,[hf]:n.ONE_MINUS_DST_COLOR,[lf]:n.ONE_MINUS_DST_ALPHA,[ff]:n.CONSTANT_COLOR,[df]:n.ONE_MINUS_CONSTANT_COLOR,[pf]:n.CONSTANT_ALPHA,[mf]:n.ONE_MINUS_CONSTANT_ALPHA};function kt(I,ne,j,pe,ce,fe,Le,Ye,ae,Ne){if(I===cs){g===!0&&(le(n.BLEND),g=!1);return}if(g===!1&&(he(n.BLEND),g=!0),I!==$u){if(I!==m||Ne!==N){if((b!==hs||R!==hs)&&(n.blendEquation(n.FUNC_ADD),b=hs,R=hs),Ne)switch(I){case Hi:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case ea:n.blendFunc(n.ONE,n.ONE);break;case qc:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Yc:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:ke("WebGLState: Invalid blending: ",I);break}else switch(I){case Hi:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case ea:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case qc:ke("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Yc:ke("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:ke("WebGLState: Invalid blending: ",I);break}C=null,w=null,A=null,_=null,S.set(0,0,0),B=0,m=I,N=Ne}return}ce=ce||ne,fe=fe||j,Le=Le||pe,(ne!==b||ce!==R)&&(n.blendEquationSeparate(ot[ne],ot[ce]),b=ne,R=ce),(j!==C||pe!==w||fe!==A||Le!==_)&&(n.blendFuncSeparate(qe[j],qe[pe],qe[fe],qe[Le]),C=j,w=pe,A=fe,_=Le),(Ye.equals(S)===!1||ae!==B)&&(n.blendColor(Ye.r,Ye.g,Ye.b,ae),S.copy(Ye),B=ae),m=I,N=!1}function It(I,ne){I.side===An?le(n.CULL_FACE):he(n.CULL_FACE);let j=I.side===en;ne&&(j=!j),sn(j),I.blending===Hi&&I.transparent===!1?kt(cs):kt(I.blending,I.blendEquation,I.blendSrc,I.blendDst,I.blendEquationAlpha,I.blendSrcAlpha,I.blendDstAlpha,I.blendColor,I.blendAlpha,I.premultipliedAlpha),a.setFunc(I.depthFunc),a.setTest(I.depthTest),a.setMask(I.depthWrite),r.setMask(I.colorWrite);let pe=I.stencilWrite;o.setTest(pe),pe&&(o.setMask(I.stencilWriteMask),o.setFunc(I.stencilFunc,I.stencilRef,I.stencilFuncMask),o.setOp(I.stencilFail,I.stencilZFail,I.stencilZPass)),Nt(I.polygonOffset,I.polygonOffsetFactor,I.polygonOffsetUnits),I.alphaToCoverage===!0?he(n.SAMPLE_ALPHA_TO_COVERAGE):le(n.SAMPLE_ALPHA_TO_COVERAGE)}function sn(I){O!==I&&(I?n.frontFace(n.CW):n.frontFace(n.CCW),O=I)}function St(I){I!==Ju?(he(n.CULL_FACE),I!==k&&(I===Xc?n.cullFace(n.BACK):I===Ku?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):le(n.CULL_FACE),k=I}function $n(I){I!==Z&&(K&&n.lineWidth(I),Z=I)}function Nt(I,ne,j){I?(he(n.POLYGON_OFFSET_FILL),(L!==ne||J!==j)&&(L=ne,J=j,a.getReversed()&&(ne=-ne,j=-j),n.polygonOffset(ne,j))):le(n.POLYGON_OFFSET_FILL)}function _n(I){I?he(n.SCISSOR_TEST):le(n.SCISSOR_TEST)}function yn(I){I===void 0&&(I=n.TEXTURE0+$-1),E!==I&&(n.activeTexture(I),E=I)}function vn(I,ne,j){j===void 0&&(E===null?j=n.TEXTURE0+$-1:j=E);let pe=P[j];pe===void 0&&(pe={type:void 0,texture:void 0},P[j]=pe),(pe.type!==I||pe.texture!==ne)&&(E!==j&&(n.activeTexture(j),E=j),n.bindTexture(I,ne||Te[I]),pe.type=I,pe.texture=ne)}function F(){let I=P[E];I!==void 0&&I.type!==void 0&&(n.bindTexture(I.type,null),I.type=void 0,I.texture=void 0)}function Mn(){try{n.compressedTexImage2D(...arguments)}catch(I){ke("WebGLState:",I)}}function vt(){try{n.compressedTexImage3D(...arguments)}catch(I){ke("WebGLState:",I)}}function Mt(){try{n.texSubImage2D(...arguments)}catch(I){ke("WebGLState:",I)}}function ye(){try{n.texSubImage3D(...arguments)}catch(I){ke("WebGLState:",I)}}function Pt(){try{n.compressedTexSubImage2D(...arguments)}catch(I){ke("WebGLState:",I)}}function Ue(){try{n.compressedTexSubImage3D(...arguments)}catch(I){ke("WebGLState:",I)}}function Ge(){try{n.texStorage2D(...arguments)}catch(I){ke("WebGLState:",I)}}function T(){try{n.texStorage3D(...arguments)}catch(I){ke("WebGLState:",I)}}function y(){try{n.texImage2D(...arguments)}catch(I){ke("WebGLState:",I)}}function G(){try{n.texImage3D(...arguments)}catch(I){ke("WebGLState:",I)}}function re(I){return d[I]!==void 0?d[I]:n.getParameter(I)}function ie(I,ne){d[I]!==ne&&(n.pixelStorei(I,ne),d[I]=ne)}function ue(I){W.equals(I)===!1&&(n.scissor(I.x,I.y,I.z,I.w),W.copy(I))}function xe(I){Q.equals(I)===!1&&(n.viewport(I.x,I.y,I.z,I.w),Q.copy(I))}function ee(I,ne){let j=c.get(ne);j===void 0&&(j=new WeakMap,c.set(ne,j));let pe=j.get(I);pe===void 0&&(pe=n.getUniformBlockIndex(ne,I.name),n.uniformBlockBinding(ne,pe,pe),j.set(I,pe))}function te(I,ne,j){let ce=c.get(ne).get(I);l[ce]!==j&&(n.bindBufferBase(n.UNIFORM_BUFFER,ce,j),l[ce]=j)}function de(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),a.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),n.pixelStorei(n.PACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,n.BROWSER_DEFAULT_WEBGL),n.pixelStorei(n.PACK_ROW_LENGTH,0),n.pixelStorei(n.PACK_SKIP_PIXELS,0),n.pixelStorei(n.PACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_ROW_LENGTH,0),n.pixelStorei(n.UNPACK_IMAGE_HEIGHT,0),n.pixelStorei(n.UNPACK_SKIP_PIXELS,0),n.pixelStorei(n.UNPACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_SKIP_IMAGES,0),u={},d={},E=null,P={},f={},l={},p=new WeakMap,x=[],M=null,g=!1,m=null,b=null,C=null,w=null,R=null,A=null,_=null,S=new ze(0,0,0),B=0,N=!1,O=null,k=null,Z=null,L=null,J=null,W.set(0,0,n.canvas.width,n.canvas.height),Q.set(0,0,n.canvas.width,n.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:he,disable:le,bindFramebuffer:Ae,drawBuffers:me,useProgram:Oe,setBlending:kt,setMaterial:It,setFlipSided:sn,setCullFace:St,setLineWidth:$n,setPolygonOffset:Nt,setScissorTest:_n,activeTexture:yn,bindTexture:vn,unbindTexture:F,compressedTexImage2D:Mn,compressedTexImage3D:vt,texImage2D:y,texImage3D:G,pixelStorei:ie,getParameter:re,updateUBOMapping:ee,uniformBlockBinding:te,texStorage2D:Ge,texStorage3D:T,texSubImage2D:Mt,texSubImage3D:ye,compressedTexSubImage2D:Pt,compressedTexSubImage3D:Ue,scissor:ue,viewport:xe,reset:de}}function A_(n,e,t,i,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new We,u=new WeakMap,d=new Set,f,p=new WeakMap,x=new Set,M=new FinalizationRegistry(T=>x.delete(T)),g=!1;try{g=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(T,y){return g?new OffscreenCanvas(T,y):Ir("canvas")}function b(T,y,G){let re=1,ie=Ge(T);if((ie.width>G||ie.height>G)&&(re=G/Math.max(ie.width,ie.height)),re<1)if(typeof HTMLImageElement<"u"&&T instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&T instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&T instanceof ImageBitmap||typeof VideoFrame<"u"&&T instanceof VideoFrame){let ue=Math.floor(re*ie.width),xe=Math.floor(re*ie.height);f===void 0&&(f=m(ue,xe));let ee=y?m(ue,xe):f;return ee.width=ue,ee.height=xe,ee.getContext("2d").drawImage(T,0,0,ue,xe),Be("WebGLRenderer: Texture has been resized from ("+ie.width+"x"+ie.height+") to ("+ue+"x"+xe+")."),ee}else return"data"in T&&Be("WebGLRenderer: Image in DataTexture is too big ("+ie.width+"x"+ie.height+")."),T;return T}function C(T){return T.generateMipmaps}function w(T){n.generateMipmap(T)}function R(T){return T.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:T.isWebGL3DRenderTarget?n.TEXTURE_3D:T.isWebGLArrayRenderTarget||T.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function A(T,y,G,re,ie,ue=!1){if(T!==null){if(n[T]!==void 0)return n[T];Be("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+T+"'")}let xe;re&&(xe=e.get("EXT_texture_norm16"),xe||Be("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let ee=y;if(y===n.RED&&(G===n.FLOAT&&(ee=n.R32F),G===n.HALF_FLOAT&&(ee=n.R16F),G===n.UNSIGNED_BYTE&&(ee=n.R8),G===n.UNSIGNED_SHORT&&xe&&(ee=xe.R16_EXT),G===n.SHORT&&xe&&(ee=xe.R16_SNORM_EXT)),y===n.RED_INTEGER&&(G===n.UNSIGNED_BYTE&&(ee=n.R8UI),G===n.UNSIGNED_SHORT&&(ee=n.R16UI),G===n.UNSIGNED_INT&&(ee=n.R32UI),G===n.BYTE&&(ee=n.R8I),G===n.SHORT&&(ee=n.R16I),G===n.INT&&(ee=n.R32I)),y===n.RG&&(G===n.FLOAT&&(ee=n.RG32F),G===n.HALF_FLOAT&&(ee=n.RG16F),G===n.UNSIGNED_BYTE&&(ee=n.RG8),G===n.UNSIGNED_SHORT&&xe&&(ee=xe.RG16_EXT),G===n.SHORT&&xe&&(ee=xe.RG16_SNORM_EXT)),y===n.RG_INTEGER&&(G===n.UNSIGNED_BYTE&&(ee=n.RG8UI),G===n.UNSIGNED_SHORT&&(ee=n.RG16UI),G===n.UNSIGNED_INT&&(ee=n.RG32UI),G===n.BYTE&&(ee=n.RG8I),G===n.SHORT&&(ee=n.RG16I),G===n.INT&&(ee=n.RG32I)),y===n.RGB_INTEGER&&(G===n.UNSIGNED_BYTE&&(ee=n.RGB8UI),G===n.UNSIGNED_SHORT&&(ee=n.RGB16UI),G===n.UNSIGNED_INT&&(ee=n.RGB32UI),G===n.BYTE&&(ee=n.RGB8I),G===n.SHORT&&(ee=n.RGB16I),G===n.INT&&(ee=n.RGB32I)),y===n.RGBA_INTEGER&&(G===n.UNSIGNED_BYTE&&(ee=n.RGBA8UI),G===n.UNSIGNED_SHORT&&(ee=n.RGBA16UI),G===n.UNSIGNED_INT&&(ee=n.RGBA32UI),G===n.BYTE&&(ee=n.RGBA8I),G===n.SHORT&&(ee=n.RGBA16I),G===n.INT&&(ee=n.RGBA32I)),y===n.RGB&&(G===n.UNSIGNED_SHORT&&xe&&(ee=xe.RGB16_EXT),G===n.SHORT&&xe&&(ee=xe.RGB16_SNORM_EXT),G===n.UNSIGNED_INT_5_9_9_9_REV&&(ee=n.RGB9_E5),G===n.UNSIGNED_INT_10F_11F_11F_REV&&(ee=n.R11F_G11F_B10F)),y===n.RGBA){let te=ue?Cr:je.getTransfer(ie);G===n.FLOAT&&(ee=n.RGBA32F),G===n.HALF_FLOAT&&(ee=n.RGBA16F),G===n.UNSIGNED_BYTE&&(ee=te===at?n.SRGB8_ALPHA8:n.RGBA8),G===n.UNSIGNED_SHORT&&xe&&(ee=xe.RGBA16_EXT),G===n.SHORT&&xe&&(ee=xe.RGBA16_SNORM_EXT),G===n.UNSIGNED_SHORT_4_4_4_4&&(ee=n.RGBA4),G===n.UNSIGNED_SHORT_5_5_5_1&&(ee=n.RGB5_A1)}return(ee===n.R16F||ee===n.R32F||ee===n.RG16F||ee===n.RG32F||ee===n.RGBA16F||ee===n.RGBA32F)&&e.get("EXT_color_buffer_float"),ee}function _(T,y){let G;return T?y===null||y===Vn||y===fs?G=n.DEPTH24_STENCIL8:y===Wn?G=n.DEPTH32F_STENCIL8:y===ir&&(G=n.DEPTH24_STENCIL8,Be("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):y===null||y===Vn||y===fs?G=n.DEPTH_COMPONENT24:y===Wn?G=n.DEPTH_COMPONENT32F:y===ir&&(G=n.DEPTH_COMPONENT16),G}function S(T,y){return C(T)===!0||T.isFramebufferTexture&&T.minFilter!==Bt&&T.minFilter!==jt?Math.log2(Math.max(y.width,y.height))+1:T.mipmaps.length>0?T.mipmaps.length:T.isCompressedTexture&&Array.isArray(T.image)?y.mipmaps.length:1}function B(T){let y=new WeakRef(T);i.get(T).__ref=y,x.add(y),M.register(T,y,y)}function N(T){let y=i.get(T).__ref;y!==void 0&&(x.delete(y),M.unregister(y))}function O(T){Z(T.target)}function k(T){L(T.target)}function Z(T){T.removeEventListener("dispose",O),N(T),$(T),T.isVideoTexture&&u.delete(T),T.isHTMLTexture&&d.delete(T)}function L(T){T.removeEventListener("dispose",k),N(T),se(T)}function J(){for(let T of x){let y=T.deref();y!==void 0&&(y.isRenderTarget===!0?L(y):Z(y))}x.clear(),d.clear()}function $(T){let y=i.get(T);if(y.__webglInit===void 0)return;let G=T.source,re=p.get(G);if(re){let ie=re[y.__cacheKey];ie.usedTimes--,ie.usedTimes===0&&K(T),Object.keys(re).length===0&&p.delete(G)}i.remove(T)}function K(T){let y=i.get(T);n.deleteTexture(y.__webglTexture);let G=T.source,re=p.get(G);delete re[y.__cacheKey],a.memory.textures--}function se(T){let y=i.get(T);y.__depthDisposeCallback&&y.__depthDisposeCallback();let G=T.depthTexture;if(G&&G.renderTarget===T&&Z(G),T.isWebGLCubeRenderTarget)for(let ie=0;ie<6;ie++){if(Array.isArray(y.__webglFramebuffer[ie]))for(let ue=0;ue<y.__webglFramebuffer[ie].length;ue++)n.deleteFramebuffer(y.__webglFramebuffer[ie][ue]);else n.deleteFramebuffer(y.__webglFramebuffer[ie]);y.__webglDepthbuffer&&n.deleteRenderbuffer(y.__webglDepthbuffer[ie])}else{if(Array.isArray(y.__webglFramebuffer))for(let ie=0;ie<y.__webglFramebuffer.length;ie++)n.deleteFramebuffer(y.__webglFramebuffer[ie]);else n.deleteFramebuffer(y.__webglFramebuffer);if(y.__webglDepthbuffer&&n.deleteRenderbuffer(y.__webglDepthbuffer),y.__webglMultisampledFramebuffer&&n.deleteFramebuffer(y.__webglMultisampledFramebuffer),y.__webglColorRenderbuffer)for(let ie=0;ie<y.__webglColorRenderbuffer.length;ie++)y.__webglColorRenderbuffer[ie]&&n.deleteRenderbuffer(y.__webglColorRenderbuffer[ie]);y.__webglDepthRenderbuffer&&n.deleteRenderbuffer(y.__webglDepthRenderbuffer)}let re=T.textures;for(let ie=0,ue=re.length;ie<ue;ie++){let xe=i.get(re[ie]);xe.__webglTexture&&(n.deleteTexture(xe.__webglTexture),a.memory.textures--),i.remove(re[ie])}i.remove(T)}let q=0;function E(){q=0}function P(){return q}function U(T){q=T}function X(){let T=q;return T>=s.maxTextures&&Be("WebGLTextures: Trying to use "+(T+1)+" texture units while this GPU supports only "+s.maxTextures),q+=1,T}function W(T){let y=[];return y.push(T.wrapS),y.push(T.wrapT),y.push(T.wrapR||0),y.push(T.magFilter),y.push(T.minFilter),y.push(T.anisotropy),y.push(T.internalFormat),y.push(T.format),y.push(T.type),y.push(T.generateMipmaps),y.push(T.mipmapsAutoUpdate),y.push(T.premultiplyAlpha),y.push(T.flipY),y.push(T.unpackAlignment),y.push(T.colorSpace),y.join()}function Q(T,y){let G=i.get(T);if(T.isVideoTexture&&Pt(T),T.isRenderTargetTexture===!1&&T.isExternalTexture!==!0&&T.version>0&&G.__version!==T.version){let re=T.image;if(re===null)Be("WebGLRenderer: Texture marked for update but no image data found.");else if(re.complete===!1)Be("WebGLRenderer: Texture marked for update but image is incomplete");else{It(G,T,y);return}}else T.isExternalTexture&&(G.__webglTexture=T.sourceTexture?T.sourceTexture:null);t.bindTexture(n.TEXTURE_2D,G.__webglTexture,n.TEXTURE0+y)}function oe(T,y){let G=i.get(T);if(T.isRenderTargetTexture===!1&&T.version>0&&G.__version!==T.version){It(G,T,y);return}else T.isExternalTexture&&(G.__webglTexture=T.sourceTexture?T.sourceTexture:null);t.bindTexture(n.TEXTURE_2D_ARRAY,G.__webglTexture,n.TEXTURE0+y)}function Te(T,y){let G=i.get(T);if(T.isRenderTargetTexture===!1&&T.version>0&&G.__version!==T.version){It(G,T,y);return}t.bindTexture(n.TEXTURE_3D,G.__webglTexture,n.TEXTURE0+y)}function he(T,y){let G=i.get(T);if(T.version>0&&G.__version!==T.version){sn(G,T,y);return}t.bindTexture(n.TEXTURE_CUBE_MAP,G.__webglTexture,n.TEXTURE0+y)}let le={[Vs]:n.REPEAT,[Qn]:n.CLAMP_TO_EDGE,[fo]:n.MIRRORED_REPEAT},Ae={[Bt]:n.NEAREST,[_f]:n.NEAREST_MIPMAP_NEAREST,[na]:n.NEAREST_MIPMAP_LINEAR,[jt]:n.LINEAR,[Go]:n.LINEAR_MIPMAP_NEAREST,[vi]:n.LINEAR_MIPMAP_LINEAR},me={[bf]:n.NEVER,[fh]:n.ALWAYS,[Sf]:n.LESS,[hh]:n.LEQUAL,[wf]:n.EQUAL,[uh]:n.GEQUAL,[Tf]:n.GREATER,[Ef]:n.NOTEQUAL};function Oe(T,y){if(y.type===Wn&&e.has("OES_texture_float_linear")===!1&&(y.magFilter===jt||y.magFilter===Go||y.magFilter===na||y.magFilter===vi||y.minFilter===jt||y.minFilter===Go||y.minFilter===na||y.minFilter===vi)&&Be("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(T,n.TEXTURE_WRAP_S,le[y.wrapS]),n.texParameteri(T,n.TEXTURE_WRAP_T,le[y.wrapT]),(T===n.TEXTURE_3D||T===n.TEXTURE_2D_ARRAY)&&n.texParameteri(T,n.TEXTURE_WRAP_R,le[y.wrapR]),n.texParameteri(T,n.TEXTURE_MAG_FILTER,Ae[y.magFilter]),n.texParameteri(T,n.TEXTURE_MIN_FILTER,Ae[y.minFilter]),y.compareFunction&&(n.texParameteri(T,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(T,n.TEXTURE_COMPARE_FUNC,me[y.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(y.magFilter===Bt||y.minFilter!==na&&y.minFilter!==vi||y.type===Wn&&e.has("OES_texture_float_linear")===!1)return;if(y.anisotropy>1||i.get(y).__currentAnisotropy){let G=e.get("EXT_texture_filter_anisotropic");n.texParameterf(T,G.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(y.anisotropy,s.getMaxAnisotropy())),i.get(y).__currentAnisotropy=y.anisotropy}}}function ot(T,y){let G=!1;T.__webglInit===void 0&&(T.__webglInit=!0,y.addEventListener("dispose",O),B(y));let re=y.source,ie=p.get(re);ie===void 0&&(ie={},p.set(re,ie));let ue=W(y);if(ue!==T.__cacheKey){ie[ue]===void 0&&(ie[ue]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,G=!0),ie[ue].usedTimes++;let xe=ie[T.__cacheKey];xe!==void 0&&(ie[T.__cacheKey].usedTimes--,xe.usedTimes===0&&K(y)),T.__cacheKey=ue,T.__webglTexture=ie[ue].texture}return G}function qe(T,y,G){return Math.floor(Math.floor(T/G)/y)}function kt(T,y,G,re){let ue=T.updateRanges;if(ue.length===0)t.texSubImage2D(n.TEXTURE_2D,0,0,0,y.width,y.height,G,re,y.data);else{ue.sort((I,ne)=>I.start-ne.start);let xe=0;for(let I=1;I<ue.length;I++){let ne=ue[xe],j=ue[I],pe=ne.start+ne.count,ce=qe(j.start,y.width,4),fe=qe(ne.start,y.width,4);j.start<=pe+1&&ce===fe&&qe(j.start+j.count-1,y.width,4)===ce?ne.count=Math.max(ne.count,j.start+j.count-ne.start):(++xe,ue[xe]=j)}ue.length=xe+1;let ee=t.getParameter(n.UNPACK_ROW_LENGTH),te=t.getParameter(n.UNPACK_SKIP_PIXELS),de=t.getParameter(n.UNPACK_SKIP_ROWS);t.pixelStorei(n.UNPACK_ROW_LENGTH,y.width);for(let I=0,ne=ue.length;I<ne;I++){let j=ue[I],pe=Math.floor(j.start/4),ce=Math.ceil(j.count/4),fe=pe%y.width,Le=Math.floor(pe/y.width),Ye=ce,ae=1;t.pixelStorei(n.UNPACK_SKIP_PIXELS,fe),t.pixelStorei(n.UNPACK_SKIP_ROWS,Le),t.texSubImage2D(n.TEXTURE_2D,0,fe,Le,Ye,ae,G,re,y.data)}T.clearUpdateRanges(),t.pixelStorei(n.UNPACK_ROW_LENGTH,ee),t.pixelStorei(n.UNPACK_SKIP_PIXELS,te),t.pixelStorei(n.UNPACK_SKIP_ROWS,de)}}function It(T,y,G){let re=n.TEXTURE_2D;(y.isDataArrayTexture||y.isCompressedArrayTexture)&&(re=n.TEXTURE_2D_ARRAY),y.isData3DTexture&&(re=n.TEXTURE_3D);let ie=ot(T,y),ue=y.source;t.bindTexture(re,T.__webglTexture,n.TEXTURE0+G);let xe=i.get(ue);if(ue.version!==xe.__version||ie===!0){if(t.activeTexture(n.TEXTURE0+G),(typeof ImageBitmap<"u"&&y.image instanceof ImageBitmap)===!1){let ae=je.getPrimaries(je.workingColorSpace),Ne=y.colorSpace===bi?null:je.getPrimaries(y.colorSpace),Xe=y.colorSpace===bi||ae===Ne?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,y.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Xe)}t.pixelStorei(n.UNPACK_ALIGNMENT,y.unpackAlignment);let te=b(y.image,!1,s.maxTextureSize);te=Ue(y,te);let de=r.convert(y.format,y.colorSpace),I=r.convert(y.type),ne=A(y.internalFormat,de,I,y.normalized,y.colorSpace,y.isVideoTexture);Oe(re,y);let j,pe=y.mipmaps,ce=y.isVideoTexture!==!0,fe=xe.__version===void 0||ie===!0,Le=ue.dataReady,Ye=S(y,te);if(y.isDepthTexture)ne=_(y.format===Mi,y.type),fe&&(ce?t.texStorage2D(n.TEXTURE_2D,1,ne,te.width,te.height):t.texImage2D(n.TEXTURE_2D,0,ne,te.width,te.height,0,de,I,null));else if(y.isDataTexture)if(pe.length>0){ce&&fe&&t.texStorage2D(n.TEXTURE_2D,Ye,ne,pe[0].width,pe[0].height);for(let ae=0,Ne=pe.length;ae<Ne;ae++)j=pe[ae],ce?Le&&t.texSubImage2D(n.TEXTURE_2D,ae,0,0,j.width,j.height,de,I,j.data):t.texImage2D(n.TEXTURE_2D,ae,ne,j.width,j.height,0,de,I,j.data);y.generateMipmaps=!1}else ce?(fe&&t.texStorage2D(n.TEXTURE_2D,Ye,ne,te.width,te.height),Le&&kt(y,te,de,I)):t.texImage2D(n.TEXTURE_2D,0,ne,te.width,te.height,0,de,I,te.data);else if(y.isCompressedTexture)if(y.isCompressedArrayTexture){ce&&fe&&t.texStorage3D(n.TEXTURE_2D_ARRAY,Ye,ne,pe[0].width,pe[0].height,te.depth);for(let ae=0,Ne=pe.length;ae<Ne;ae++)if(j=pe[ae],y.format!==qn)if(de!==null)if(ce){if(Le)if(y.layerUpdates.size>0){let Xe=_h(j.width,j.height,y.format,y.type);for(let ve of y.layerUpdates){let lt=j.data.subarray(ve*Xe/j.data.BYTES_PER_ELEMENT,(ve+1)*Xe/j.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,ae,0,0,ve,j.width,j.height,1,de,lt)}}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,ae,0,0,0,j.width,j.height,te.depth,de,j.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,ae,ne,j.width,j.height,te.depth,0,j.data,0,0);else Be("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else ce?Le&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,ae,0,0,0,j.width,j.height,te.depth,de,I,j.data):t.texImage3D(n.TEXTURE_2D_ARRAY,ae,ne,j.width,j.height,te.depth,0,de,I,j.data);y.layerUpdates.size>0&&y.clearLayerUpdates()}else{ce&&fe&&t.texStorage2D(n.TEXTURE_2D,Ye,ne,pe[0].width,pe[0].height);for(let ae=0,Ne=pe.length;ae<Ne;ae++)j=pe[ae],y.format!==qn?de!==null?ce?Le&&t.compressedTexSubImage2D(n.TEXTURE_2D,ae,0,0,j.width,j.height,de,j.data):t.compressedTexImage2D(n.TEXTURE_2D,ae,ne,j.width,j.height,0,j.data):Be("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ce?Le&&t.texSubImage2D(n.TEXTURE_2D,ae,0,0,j.width,j.height,de,I,j.data):t.texImage2D(n.TEXTURE_2D,ae,ne,j.width,j.height,0,de,I,j.data)}else if(y.isDataArrayTexture)if(ce){if(fe&&t.texStorage3D(n.TEXTURE_2D_ARRAY,Ye,ne,te.width,te.height,te.depth),Le)if(y.layerUpdates.size>0){let ae=_h(te.width,te.height,y.format,y.type);for(let Ne of y.layerUpdates){let Xe=te.data.subarray(Ne*ae/te.data.BYTES_PER_ELEMENT,(Ne+1)*ae/te.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,Ne,te.width,te.height,1,de,I,Xe)}y.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,te.width,te.height,te.depth,de,I,te.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,ne,te.width,te.height,te.depth,0,de,I,te.data);else if(y.isData3DTexture)ce?(fe&&t.texStorage3D(n.TEXTURE_3D,Ye,ne,te.width,te.height,te.depth),Le&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,te.width,te.height,te.depth,de,I,te.data)):t.texImage3D(n.TEXTURE_3D,0,ne,te.width,te.height,te.depth,0,de,I,te.data);else if(y.isFramebufferTexture){if(fe)if(ce)t.texStorage2D(n.TEXTURE_2D,Ye,ne,te.width,te.height);else{let ae=te.width,Ne=te.height;for(let Xe=0;Xe<Ye;Xe++)t.texImage2D(n.TEXTURE_2D,Xe,ne,ae,Ne,0,de,I,null),ae>>=1,Ne>>=1}}else if(y.isHTMLTexture){if("texElementImage2D"in n){let ae=n.canvas;if(ae.hasAttribute("layoutsubtree")||ae.setAttribute("layoutsubtree","true"),te.parentNode!==ae){ae.appendChild(te),d.add(y),ae.onpaint=Ne=>{let Xe=Ne.changedElements;for(let ve of d)Xe.includes(ve.image)&&(ve.needsUpdate=!0)},ae.requestPaint();return}if(n.texElementImage2D.length===3)n.texElementImage2D(n.TEXTURE_2D,n.RGBA8,te);else{let Xe=n.RGBA,ve=n.RGBA,lt=n.UNSIGNED_BYTE;n.texElementImage2D(n.TEXTURE_2D,0,Xe,ve,lt,te)}n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE)}}else if(pe.length>0){if(ce&&fe){let ae=Ge(pe[0]);t.texStorage2D(n.TEXTURE_2D,Ye,ne,ae.width,ae.height)}for(let ae=0,Ne=pe.length;ae<Ne;ae++)j=pe[ae],ce?Le&&t.texSubImage2D(n.TEXTURE_2D,ae,0,0,de,I,j):t.texImage2D(n.TEXTURE_2D,ae,ne,de,I,j);y.generateMipmaps=!1}else if(ce){if(fe){let ae=Ge(te);t.texStorage2D(n.TEXTURE_2D,Ye,ne,ae.width,ae.height)}Le&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,de,I,te)}else t.texImage2D(n.TEXTURE_2D,0,ne,de,I,te);C(y)&&y.mipmapsAutoUpdate===!0&&w(re),xe.__version=ue.version,y.onUpdate&&y.onUpdate(y)}T.__version=y.version}function sn(T,y,G){if(y.image.length!==6)return;let re=ot(T,y),ie=y.source;t.bindTexture(n.TEXTURE_CUBE_MAP,T.__webglTexture,n.TEXTURE0+G);let ue=i.get(ie);if(ie.version!==ue.__version||re===!0){t.activeTexture(n.TEXTURE0+G);let xe=je.getPrimaries(je.workingColorSpace),ee=y.colorSpace===bi?null:je.getPrimaries(y.colorSpace),te=y.colorSpace===bi||xe===ee?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,y.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),t.pixelStorei(n.UNPACK_ALIGNMENT,y.unpackAlignment),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,te);let de=y.isCompressedTexture||y.image[0].isCompressedTexture,I=y.image[0]&&y.image[0].isDataTexture,ne=[];for(let ve=0;ve<6;ve++)!de&&!I?ne[ve]=b(y.image[ve],!0,s.maxCubemapSize):ne[ve]=I?y.image[ve].image:y.image[ve],ne[ve]=Ue(y,ne[ve]);let j=ne[0],pe=r.convert(y.format,y.colorSpace),ce=r.convert(y.type),fe=A(y.internalFormat,pe,ce,y.normalized,y.colorSpace),Le=y.isVideoTexture!==!0,Ye=ue.__version===void 0||re===!0,ae=ie.dataReady,Ne=S(y,j);Oe(n.TEXTURE_CUBE_MAP,y);let Xe;if(y.isDepthTexture){if(fe=_(y.format===Mi,y.type),Ye)if(Le)t.texStorage2D(n.TEXTURE_CUBE_MAP,1,fe,j.width,j.height);else for(let ve=0;ve<6;ve++)t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ve,0,fe,j.width,j.height,0,pe,ce,null)}else if(de){Le&&Ye&&t.texStorage2D(n.TEXTURE_CUBE_MAP,Ne,fe,j.width,j.height);for(let ve=0;ve<6;ve++){Xe=ne[ve].mipmaps;for(let lt=0;lt<Xe.length;lt++){let Ut=Xe[lt];y.format!==qn?pe!==null?Le?ae&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ve,lt,0,0,Ut.width,Ut.height,pe,Ut.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ve,lt,fe,Ut.width,Ut.height,0,Ut.data):Be("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Le?ae&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ve,lt,0,0,Ut.width,Ut.height,pe,ce,Ut.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ve,lt,fe,Ut.width,Ut.height,0,pe,ce,Ut.data)}}}else{if(Xe=y.mipmaps,Le&&Ye){Xe.length>0&&Ne++;let ve=Ge(ne[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,Ne,fe,ve.width,ve.height)}for(let ve=0;ve<6;ve++)if(I){Le?ae&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ve,0,0,0,ne[ve].width,ne[ve].height,pe,ce,ne[ve].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ve,0,fe,ne[ve].width,ne[ve].height,0,pe,ce,ne[ve].data);for(let lt=0;lt<Xe.length;lt++){let Ai=Xe[lt].image[ve].image;Le?ae&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ve,lt+1,0,0,Ai.width,Ai.height,pe,ce,Ai.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ve,lt+1,fe,Ai.width,Ai.height,0,pe,ce,Ai.data)}}else{Le?ae&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ve,0,0,0,pe,ce,ne[ve]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ve,0,fe,pe,ce,ne[ve]);for(let lt=0;lt<Xe.length;lt++){let Ut=Xe[lt];Le?ae&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ve,lt+1,0,0,pe,ce,Ut.image[ve]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ve,lt+1,fe,pe,ce,Ut.image[ve])}}}C(y)&&y.mipmapsAutoUpdate===!0&&w(n.TEXTURE_CUBE_MAP),ue.__version=ie.version,y.onUpdate&&y.onUpdate(y)}T.__version=y.version}function St(T,y,G,re,ie,ue){let xe=r.convert(G.format,G.colorSpace),ee=r.convert(G.type),te=A(G.internalFormat,xe,ee,G.normalized,G.colorSpace),de=i.get(y),I=i.get(G);if(I.__renderTarget=y,!de.__hasExternalTextures){let ne=Math.max(1,y.width>>ue),j=Math.max(1,y.height>>ue);ie===n.TEXTURE_3D||ie===n.TEXTURE_2D_ARRAY?t.texImage3D(ie,ue,te,ne,j,y.depth,0,xe,ee,null):t.texImage2D(ie,ue,te,ne,j,0,xe,ee,null)}t.bindFramebuffer(n.FRAMEBUFFER,T),ye(y)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,re,ie,I.__webglTexture,0,Mt(y)):(ie===n.TEXTURE_2D||ie>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&ie<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,re,ie,I.__webglTexture,ue),t.bindFramebuffer(n.FRAMEBUFFER,null)}function $n(T,y,G){if(n.bindRenderbuffer(n.RENDERBUFFER,T),y.depthBuffer){let re=y.depthTexture,ie=re&&re.isDepthTexture?re.type:null,ue=_(y.stencilBuffer,ie),xe=y.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;ye(y)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Mt(y),ue,y.width,y.height):G?n.renderbufferStorageMultisample(n.RENDERBUFFER,Mt(y),ue,y.width,y.height):n.renderbufferStorage(n.RENDERBUFFER,ue,y.width,y.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,xe,n.RENDERBUFFER,T)}else{let re=y.textures;for(let ie=0;ie<re.length;ie++){let ue=re[ie],xe=r.convert(ue.format,ue.colorSpace),ee=r.convert(ue.type),te=A(ue.internalFormat,xe,ee,ue.normalized,ue.colorSpace);ye(y)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Mt(y),te,y.width,y.height):G?n.renderbufferStorageMultisample(n.RENDERBUFFER,Mt(y),te,y.width,y.height):n.renderbufferStorage(n.RENDERBUFFER,te,y.width,y.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Nt(T,y,G){let re=y.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(n.FRAMEBUFFER,T),!(y.depthTexture&&y.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let ie=i.get(y.depthTexture);ie.__renderTarget=y;let ue=re?y.depthTexture.image[0]:y.depthTexture.image;(!ie.__webglTexture||ue.width!==y.width||ue.height!==y.height)&&(ue.width=y.width,ue.height=y.height,y.depthTexture.needsUpdate=!0),re?he(y.depthTexture,0):Q(y.depthTexture,0);let xe=ie.__webglTexture,ee=Mt(y),te=re?n.TEXTURE_CUBE_MAP_POSITIVE_X+G:n.TEXTURE_2D,de=y.depthTexture.format===Mi?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;if(y.depthTexture.format===xi)ye(y)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,de,te,xe,0,ee):n.framebufferTexture2D(n.FRAMEBUFFER,de,te,xe,0);else if(y.depthTexture.format===Mi)ye(y)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,de,te,xe,0,ee):n.framebufferTexture2D(n.FRAMEBUFFER,de,te,xe,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function _n(T){let y=i.get(T),G=T.isWebGLCubeRenderTarget===!0;if(y.__boundDepthTexture!==T.depthTexture){let re=T.depthTexture;if(y.__depthDisposeCallback&&y.__depthDisposeCallback(),re){let ie=()=>{delete y.__boundDepthTexture,delete y.__depthDisposeCallback,re.removeEventListener("dispose",ie)};re.addEventListener("dispose",ie),y.__depthDisposeCallback=ie}y.__boundDepthTexture=re}if(T.depthTexture&&!y.__autoAllocateDepthBuffer)if(G)for(let re=0;re<6;re++)Nt(y.__webglFramebuffer[re],T,re);else T.texture.mipmaps.length>0?Nt(y.__webglFramebuffer[0],T,0):Nt(y.__webglFramebuffer,T,0);else if(G){y.__webglDepthbuffer=[];for(let re=0;re<6;re++)if(t.bindFramebuffer(n.FRAMEBUFFER,y.__webglFramebuffer[re]),y.__webglDepthbuffer[re]===void 0)y.__webglDepthbuffer[re]=n.createRenderbuffer(),$n(y.__webglDepthbuffer[re],T,!1);else{let ie=T.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ue=y.__webglDepthbuffer[re];n.bindRenderbuffer(n.RENDERBUFFER,ue),n.framebufferRenderbuffer(n.FRAMEBUFFER,ie,n.RENDERBUFFER,ue)}}else if(T.texture.mipmaps.length>0?t.bindFramebuffer(n.FRAMEBUFFER,y.__webglFramebuffer[0]):t.bindFramebuffer(n.FRAMEBUFFER,y.__webglFramebuffer),y.__webglDepthbuffer===void 0)y.__webglDepthbuffer=n.createRenderbuffer(),$n(y.__webglDepthbuffer,T,!1);else{let ie=T.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ue=y.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,ue),n.framebufferRenderbuffer(n.FRAMEBUFFER,ie,n.RENDERBUFFER,ue)}t.bindFramebuffer(n.FRAMEBUFFER,null)}function yn(T,y,G){let re=i.get(T);y!==void 0&&St(re.__webglFramebuffer,T,T.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),G!==void 0&&_n(T)}function vn(T){let y=T.texture,G=i.get(T),re=i.get(y);T.addEventListener("dispose",k),B(T);let ie=T.textures,ue=T.isWebGLCubeRenderTarget===!0,xe=ie.length>1;if(xe||(re.__webglTexture===void 0&&(re.__webglTexture=n.createTexture()),re.__version=y.version,a.memory.textures++),ue){G.__webglFramebuffer=[];for(let ee=0;ee<6;ee++)if(y.mipmaps.length>0){G.__webglFramebuffer[ee]=[];for(let te=0;te<y.mipmaps.length;te++)G.__webglFramebuffer[ee][te]=n.createFramebuffer()}else G.__webglFramebuffer[ee]=n.createFramebuffer()}else{if(y.mipmaps.length>0){G.__webglFramebuffer=[];for(let ee=0;ee<y.mipmaps.length;ee++)G.__webglFramebuffer[ee]=n.createFramebuffer()}else G.__webglFramebuffer=n.createFramebuffer();if(xe)for(let ee=0,te=ie.length;ee<te;ee++){let de=i.get(ie[ee]);de.__webglTexture===void 0&&(de.__webglTexture=n.createTexture(),a.memory.textures++)}if(T.samples>0&&ye(T)===!1){G.__webglMultisampledFramebuffer=n.createFramebuffer(),G.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,G.__webglMultisampledFramebuffer);for(let ee=0;ee<ie.length;ee++){let te=ie[ee];G.__webglColorRenderbuffer[ee]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,G.__webglColorRenderbuffer[ee]);let de=r.convert(te.format,te.colorSpace),I=r.convert(te.type),ne=A(te.internalFormat,de,I,te.normalized,te.colorSpace,T.isXRRenderTarget===!0),j=Mt(T);n.renderbufferStorageMultisample(n.RENDERBUFFER,j,ne,T.width,T.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ee,n.RENDERBUFFER,G.__webglColorRenderbuffer[ee])}n.bindRenderbuffer(n.RENDERBUFFER,null),T.depthBuffer&&(G.__webglDepthRenderbuffer=n.createRenderbuffer(),$n(G.__webglDepthRenderbuffer,T,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(ue){t.bindTexture(n.TEXTURE_CUBE_MAP,re.__webglTexture),Oe(n.TEXTURE_CUBE_MAP,y);for(let ee=0;ee<6;ee++)if(y.mipmaps.length>0)for(let te=0;te<y.mipmaps.length;te++)St(G.__webglFramebuffer[ee][te],T,y,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+ee,te);else St(G.__webglFramebuffer[ee],T,y,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+ee,0);C(y)?w(n.TEXTURE_CUBE_MAP):y.mipmaps.length>0&&n.texParameteri(n.TEXTURE_CUBE_MAP,n.TEXTURE_MAX_LEVEL,y.mipmaps.length-1),t.unbindTexture()}else if(xe){for(let ee=0,te=ie.length;ee<te;ee++){let de=ie[ee],I=i.get(de),ne=n.TEXTURE_2D;(T.isWebGL3DRenderTarget||T.isWebGLArrayRenderTarget)&&(ne=T.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(ne,I.__webglTexture),Oe(ne,de),St(G.__webglFramebuffer,T,de,n.COLOR_ATTACHMENT0+ee,ne,0),C(de)&&w(ne)}t.unbindTexture()}else{let ee=n.TEXTURE_2D;if((T.isWebGL3DRenderTarget||T.isWebGLArrayRenderTarget)&&(ee=T.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(ee,re.__webglTexture),Oe(ee,y),y.mipmaps.length>0)for(let te=0;te<y.mipmaps.length;te++)St(G.__webglFramebuffer[te],T,y,n.COLOR_ATTACHMENT0,ee,te);else St(G.__webglFramebuffer,T,y,n.COLOR_ATTACHMENT0,ee,0);C(y)?w(ee):y.mipmaps.length>0&&n.texParameteri(ee,n.TEXTURE_MAX_LEVEL,y.mipmaps.length-1),t.unbindTexture()}T.depthBuffer&&_n(T)}function F(T){let y=T.textures;for(let G=0,re=y.length;G<re;G++){let ie=y[G];if(C(ie)&&ie.mipmapsAutoUpdate===!0){let ue=R(T),xe=i.get(ie).__webglTexture;t.bindTexture(ue,xe),w(ue),t.unbindTexture()}}}let Mn=[];function vt(T){if(T.samples>0){if(ye(T)===!1){let y=T.textures,G=T.width,re=T.height,ie=n.COLOR_BUFFER_BIT,ue=T.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,xe=i.get(T),ee=y.length>1;if(ee)for(let de=0;de<y.length;de++)t.bindFramebuffer(n.FRAMEBUFFER,xe.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+de,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,xe.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+de,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,xe.__webglMultisampledFramebuffer),T.texture.mipmaps.length>0?t.bindFramebuffer(n.DRAW_FRAMEBUFFER,xe.__webglFramebuffer[0]):t.bindFramebuffer(n.DRAW_FRAMEBUFFER,xe.__webglFramebuffer);for(let de=0;de<y.length;de++){if(T.resolveDepthBuffer&&(T.depthBuffer&&(ie|=n.DEPTH_BUFFER_BIT),T.stencilBuffer&&T.resolveStencilBuffer&&(ie|=n.STENCIL_BUFFER_BIT)),ee){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,xe.__webglColorRenderbuffer[de]);let I=i.get(y[de]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,I,0)}n.blitFramebuffer(0,0,G,re,0,0,G,re,ie,n.NEAREST),l===!0&&(Mn.length=0,Mn.push(n.COLOR_ATTACHMENT0+de),T.depthBuffer&&T.storeMultisampledDepthBuffer===!1&&Mn.push(ue),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,Mn))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),ee)for(let de=0;de<y.length;de++){t.bindFramebuffer(n.FRAMEBUFFER,xe.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+de,n.RENDERBUFFER,xe.__webglColorRenderbuffer[de]);let I=i.get(y[de]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,xe.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+de,n.TEXTURE_2D,I,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,xe.__webglMultisampledFramebuffer)}else if(T.depthBuffer&&T.storeMultisampledDepthBuffer===!1&&l){let y=T.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[y])}}}function Mt(T){return Math.min(s.maxSamples,T.samples)}function ye(T){let y=i.get(T);return T.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&y.__useRenderToTexture!==!1}function Pt(T){let y=a.render.frame;u.get(T)!==y&&(u.set(T,y),T.update())}function Ue(T,y){let G=T.colorSpace,re=T.format,ie=T.type;return T.isCompressedTexture===!0||T.isVideoTexture===!0||G!==Rr&&G!==bi&&(je.getTransfer(G)===at?(re!==qn||ie!==an)&&Be("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):ke("WebGLTextures: Unsupported texture color space:",G)),y}function Ge(T){return typeof HTMLImageElement<"u"&&T instanceof HTMLImageElement?(c.width=T.naturalWidth||T.width,c.height=T.naturalHeight||T.height):typeof VideoFrame<"u"&&T instanceof VideoFrame?(c.width=T.displayWidth,c.height=T.displayHeight):(c.width=T.width,c.height=T.height),c}this.allocateTextureUnit=X,this.resetTextureUnits=E,this.getTextureUnits=P,this.setTextureUnits=U,this.setTexture2D=Q,this.setTexture2DArray=oe,this.setTexture3D=Te,this.setTextureCube=he,this.rebindTextures=yn,this.setupRenderTarget=vn,this.updateRenderTargetMipmap=F,this.updateMultisampleRenderTarget=vt,this.setupDepthRenderbuffer=_n,this.setupFrameBufferTexture=St,this.useMultisampledRTT=ye,this.dispose=J}function R_(n,e){function t(i,s=bi){let r,a=je.getTransfer(s);if(i===an)return n.UNSIGNED_BYTE;if(i===Wo)return n.UNSIGNED_SHORT_4_4_4_4;if(i===Xo)return n.UNSIGNED_SHORT_5_5_5_1;if(i===rh)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===ah)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===ih)return n.BYTE;if(i===sh)return n.SHORT;if(i===ir)return n.UNSIGNED_SHORT;if(i===Vo)return n.INT;if(i===Vn)return n.UNSIGNED_INT;if(i===Wn)return n.FLOAT;if(i===Xn)return n.HALF_FLOAT;if(i===oh)return n.ALPHA;if(i===lh)return n.RGB;if(i===qn)return n.RGBA;if(i===xi)return n.DEPTH_COMPONENT;if(i===Mi)return n.DEPTH_STENCIL;if(i===ch)return n.RED;if(i===qo)return n.RED_INTEGER;if(i===Gi)return n.RG;if(i===Yo)return n.RG_INTEGER;if(i===Zo)return n.RGBA_INTEGER;if(i===ia||i===sa||i===ra||i===aa)if(a===at)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===ia)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===sa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===ra)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===aa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===ia)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===sa)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===ra)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===aa)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Jo||i===Ko||i===$o||i===jo)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Jo)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Ko)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===$o)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===jo)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Qo||i===el||i===tl||i===nl||i===il||i===oa||i===sl)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(i===Qo||i===el)return a===at?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===tl)return a===at?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===nl)return r.COMPRESSED_R11_EAC;if(i===il)return r.COMPRESSED_SIGNED_R11_EAC;if(i===oa)return r.COMPRESSED_RG11_EAC;if(i===sl)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===rl||i===al||i===ol||i===ll||i===cl||i===hl||i===ul||i===fl||i===dl||i===pl||i===ml||i===gl||i===xl||i===_l)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(i===rl)return a===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===al)return a===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===ol)return a===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===ll)return a===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===cl)return a===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===hl)return a===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===ul)return a===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===fl)return a===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===dl)return a===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===pl)return a===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===ml)return a===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===gl)return a===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===xl)return a===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===_l)return a===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===yl||i===vl||i===Ml)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(i===yl)return a===at?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===vl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Ml)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===bl||i===Sl||i===la||i===wl)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(i===bl)return r.COMPRESSED_RED_RGTC1_EXT;if(i===Sl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===la)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===wl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===fs?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}var C_=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,I_=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Lh=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let i=new Xr(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,i=new ti({vertexShader:C_,fragmentShader:I_,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new mt(new as(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Dh=class extends ei{constructor(e,t){super();let i=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,u=null,d=null,f=null,p=null,x=null,M=typeof XRWebGLBinding<"u",g=new Lh,m={},b=t.getContextAttributes(),C=null,w=null,R=[],A=[],_=new We,S=null,B=null,N=new Gt;N.viewport=new bt;let O=new Gt;O.viewport=new bt;let k=[N,O],Z=new Fo,L=null,J=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(W){let Q=R[W];return Q===void 0&&(Q=new Ys,R[W]=Q),Q.getTargetRaySpace()},this.getControllerGrip=function(W){let Q=R[W];return Q===void 0&&(Q=new Ys,R[W]=Q),Q.getGripSpace()},this.getHand=function(W){let Q=R[W];return Q===void 0&&(Q=new Ys,R[W]=Q),Q.getHandSpace()};function $(W){let Q=A.indexOf(W.inputSource);if(Q===-1)return;let oe=R[Q];oe!==void 0&&(oe.update(W.inputSource,W.frame,c||a),oe.dispatchEvent({type:W.type,data:W.inputSource}))}function K(){s.removeEventListener("select",$),s.removeEventListener("selectstart",$),s.removeEventListener("selectend",$),s.removeEventListener("squeeze",$),s.removeEventListener("squeezestart",$),s.removeEventListener("squeezeend",$),s.removeEventListener("end",K),s.removeEventListener("inputsourceschange",se);for(let W=0;W<R.length;W++){let Q=A[W];Q!==null&&(A[W]=null,R[W].disconnect(Q))}L=null,J=null,g.reset();for(let W in m)delete m[W];if(e.setRenderTarget(C),p=null,f=null,d=null,s=null,w=null,X.stop(),i.isPresenting=!1,e.setPixelRatio(S),e.setSize(_.width,_.height,!1),B!==null){let W=B.camera;W.fov=B.fov,W.zoom=B.zoom,W.updateProjectionMatrix(),B=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(W){r=W,i.isPresenting===!0&&Be("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(W){o=W,i.isPresenting===!0&&Be("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(W){c=W},this.getBaseLayer=function(){return f!==null?f:p},this.getBinding=function(){return d===null&&M&&(d=new XRWebGLBinding(s,t)),d},this.getFrame=function(){return x},this.getSession=function(){return s},this.setSession=async function(W){if(s=W,s!==null){if(C=e.getRenderTarget(),s.addEventListener("select",$),s.addEventListener("selectstart",$),s.addEventListener("selectend",$),s.addEventListener("squeeze",$),s.addEventListener("squeezestart",$),s.addEventListener("squeezeend",$),s.addEventListener("end",K),s.addEventListener("inputsourceschange",se),b.xrCompatible!==!0&&await t.makeXRCompatible(),S=e.getPixelRatio(),e.getSize(_),M&&"createProjectionLayer"in XRWebGLBinding.prototype){let oe=null,Te=null,he=null;b.depth&&(he=b.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,oe=b.stencil?Mi:xi,Te=b.stencil?fs:Vn);let le={colorFormat:t.RGBA8,depthFormat:he,scaleFactor:r};d=this.getBinding(),f=d.createProjectionLayer(le),s.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),w=new un(f.textureWidth,f.textureHeight,{format:qn,type:an,depthTexture:new yi(f.textureWidth,f.textureHeight,Te,void 0,void 0,void 0,void 0,void 0,void 0,oe),stencilBuffer:b.stencil,colorSpace:e.outputColorSpace,samples:b.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{let oe={antialias:b.antialias,alpha:!0,depth:b.depth,stencil:b.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(s,t,oe),s.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),w=new un(p.framebufferWidth,p.framebufferHeight,{format:qn,type:an,colorSpace:e.outputColorSpace,stencilBuffer:b.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1,storeMultisampledDepthBuffer:p.ignoreDepthValues===!1,storeMultisampledStencilBuffer:p.ignoreDepthValues===!1})}w.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),X.setContext(s),X.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function se(W){for(let Q=0;Q<W.removed.length;Q++){let oe=W.removed[Q],Te=A.indexOf(oe);Te>=0&&(A[Te]=null,R[Te].disconnect(oe))}for(let Q=0;Q<W.added.length;Q++){let oe=W.added[Q],Te=A.indexOf(oe);if(Te===-1){for(let le=0;le<R.length;le++)if(le>=A.length){A.push(oe),Te=le;break}else if(A[le]===null){A[le]=oe,Te=le;break}if(Te===-1)break}let he=R[Te];he&&he.connect(oe)}}function q(W,Q){Q===null?W.matrixWorld.copy(W.matrix):W.matrixWorld.multiplyMatrices(Q.matrixWorld,W.matrix),W.matrixWorldInverse.copy(W.matrixWorld).invert()}this.updateCamera=function(W){if(s===null)return;let Q=W.near,oe=W.far;g.texture!==null&&(g.depthNear>0&&(Q=g.depthNear),g.depthFar>0&&(oe=g.depthFar)),Z.near=O.near=N.near=Q,Z.far=O.far=N.far=oe,(L!==Z.near||J!==Z.far)&&(s.updateRenderState({depthNear:Z.near,depthFar:Z.far}),L=Z.near,J=Z.far),Z.layers.mask=W.layers.mask|6,N.layers.mask=Z.layers.mask&-5,O.layers.mask=Z.layers.mask&-3;let Te=W.parent,he=Z.cameras;q(Z,Te);for(let le=0;le<he.length;le++)q(he[le],Te);Z.projectionMatrix.copy(N.projectionMatrix),Z.projectionMatrixInverse.copy(N.projectionMatrixInverse),B===null&&W.isPerspectiveCamera&&(B={camera:W,fov:W.fov,zoom:W.zoom}),E(W,Z,Te)};function E(W,Q,oe){oe===null?W.matrix.copy(Q.matrixWorld):(W.matrix.copy(oe.matrixWorld),W.matrix.invert(),W.matrix.multiply(Q.matrixWorld)),W.matrix.decompose(W.position,W.quaternion,W.scale),W.updateMatrixWorld(!0),W.projectionMatrix.copy(Q.projectionMatrix),W.projectionMatrixInverse.copy(Q.projectionMatrixInverse),W.isPerspectiveCamera&&(W.fov=Lr*2*Math.atan(1/W.projectionMatrix.elements[5]),W.zoom=1)}this.getCamera=function(){return Z},this.getFoveation=function(){if(!(f===null&&p===null))return l},this.setFoveation=function(W){l=W,f!==null&&(f.fixedFoveation=W),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=W)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(Z)},this.getCameraTexture=function(W){return m[W]};let P=null;function U(W,Q){if(u=Q.getViewerPose(c||a),x=Q,u!==null){let oe=u.views;p!==null&&(e.setRenderTargetFramebuffer(w,p.framebuffer),e.setRenderTarget(w));let Te=!1;oe.length!==Z.cameras.length&&(Z.cameras.length=0,Te=!0);for(let me=0;me<oe.length;me++){let Oe=oe[me],ot=null;if(p!==null)ot=p.getViewport(Oe);else{let kt=d.getViewSubImage(f,Oe);ot=kt.viewport,me===0&&(e.setRenderTargetTextures(w,kt.colorTexture,kt.depthStencilTexture),e.setRenderTarget(w))}let qe=k[me];qe===void 0&&(qe=new Gt,qe.layers.enable(me),qe.viewport=new bt,k[me]=qe),qe.matrix.fromArray(Oe.transform.matrix),qe.matrix.decompose(qe.position,qe.quaternion,qe.scale),qe.projectionMatrix.fromArray(Oe.projectionMatrix),qe.projectionMatrixInverse.copy(qe.projectionMatrix).invert(),qe.viewport.set(ot.x,ot.y,ot.width,ot.height),me===0&&(Z.matrix.copy(qe.matrix),Z.matrix.decompose(Z.position,Z.quaternion,Z.scale)),Te===!0&&Z.cameras.push(qe)}let he=s.enabledFeatures;if(he&&he.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&M){d=i.getBinding();let me=d.getDepthInformation(oe[0]);me&&me.isValid&&me.texture&&g.init(me,s.renderState)}if(he&&he.includes("camera-access")&&M){e.state.unbindTexture(),d=i.getBinding();for(let me=0;me<oe.length;me++){let Oe=oe[me].camera;if(Oe){let ot=m[Oe];ot||(ot=new Xr,m[Oe]=ot);let qe=d.getCameraImage(Oe);ot.sourceTexture=qe}}}}for(let oe=0;oe<R.length;oe++){let Te=A[oe],he=R[oe];Te!==null&&he!==void 0&&he.update(Te,Q,c||a)}P&&P(W,Q),Q.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:Q}),x=null}let X=new ad;X.setAnimationLoop(U),this.setAnimationLoop=function(W){P=W},this.dispose=function(){}}},P_=new ct,gd=new He;gd.set(-1,0,0,0,1,0,0,0,1);function L_(n,e){function t(g,m){g.matrixAutoUpdate===!0&&g.updateMatrix(),m.value.copy(g.matrix)}function i(g,m){m.color.getRGB(g.fogColor.value,mh(n)),m.isFog?(g.fogNear.value=m.near,g.fogFar.value=m.far):m.isFogExp2&&(g.fogDensity.value=m.density)}function s(g,m,b,C,w){m.isNodeMaterial?m.uniformsNeedUpdate=!1:m.isMeshBasicMaterial?r(g,m):m.isMeshLambertMaterial?(r(g,m),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)):m.isMeshToonMaterial?(r(g,m),d(g,m)):m.isMeshPhongMaterial?(r(g,m),u(g,m),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)):m.isMeshStandardMaterial?(r(g,m),f(g,m),m.isMeshPhysicalMaterial&&p(g,m,w)):m.isMeshMatcapMaterial?(r(g,m),x(g,m)):m.isMeshDepthMaterial?r(g,m):m.isMeshDistanceMaterial?(r(g,m),M(g,m)):m.isMeshNormalMaterial?r(g,m):m.isLineBasicMaterial?(a(g,m),m.isLineDashedMaterial&&o(g,m)):m.isPointsMaterial?l(g,m,b,C):m.isSpriteMaterial?c(g,m):m.isShadowMaterial?(g.color.value.copy(m.color),g.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(g,m){g.opacity.value=m.opacity,m.color&&g.diffuse.value.copy(m.color),m.emissive&&g.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(g.map.value=m.map,t(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,t(m.alphaMap,g.alphaMapTransform)),m.bumpMap&&(g.bumpMap.value=m.bumpMap,t(m.bumpMap,g.bumpMapTransform),g.bumpScale.value=m.bumpScale,m.side===en&&(g.bumpScale.value*=-1)),m.normalMap&&(g.normalMap.value=m.normalMap,t(m.normalMap,g.normalMapTransform),g.normalScale.value.copy(m.normalScale),m.side===en&&g.normalScale.value.negate()),m.displacementMap&&(g.displacementMap.value=m.displacementMap,t(m.displacementMap,g.displacementMapTransform),g.displacementScale.value=m.displacementScale,g.displacementBias.value=m.displacementBias),m.emissiveMap&&(g.emissiveMap.value=m.emissiveMap,t(m.emissiveMap,g.emissiveMapTransform)),m.specularMap&&(g.specularMap.value=m.specularMap,t(m.specularMap,g.specularMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest);let b=e.get(m),C=b.envMap,w=b.envMapRotation;C&&(g.envMap.value=C,g.envMapRotation.value.setFromMatrix4(P_.makeRotationFromEuler(w)).transpose(),C.isCubeTexture&&C.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply(gd),g.reflectivity.value=m.reflectivity,g.ior.value=m.ior,g.refractionRatio.value=m.refractionRatio),m.lightMap&&(g.lightMap.value=m.lightMap,g.lightMapIntensity.value=m.lightMapIntensity,t(m.lightMap,g.lightMapTransform)),m.aoMap&&(g.aoMap.value=m.aoMap,g.aoMapIntensity.value=m.aoMapIntensity,t(m.aoMap,g.aoMapTransform))}function a(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,m.map&&(g.map.value=m.map,t(m.map,g.mapTransform))}function o(g,m){g.dashSize.value=m.dashSize,g.totalSize.value=m.dashSize+m.gapSize,g.scale.value=m.scale}function l(g,m,b,C){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.size.value=m.size*b,g.scale.value=C*.5,m.map&&(g.map.value=m.map,t(m.map,g.uvTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,t(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function c(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.rotation.value=m.rotation,m.map&&(g.map.value=m.map,t(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,t(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function u(g,m){g.specular.value.copy(m.specular),g.shininess.value=Math.max(m.shininess,1e-4)}function d(g,m){m.gradientMap&&(g.gradientMap.value=m.gradientMap)}function f(g,m){g.metalness.value=m.metalness,m.metalnessMap&&(g.metalnessMap.value=m.metalnessMap,t(m.metalnessMap,g.metalnessMapTransform)),g.roughness.value=m.roughness,m.roughnessMap&&(g.roughnessMap.value=m.roughnessMap,t(m.roughnessMap,g.roughnessMapTransform)),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)}function p(g,m,b){g.ior.value=m.ior,m.diffuseRoughness>0&&(g.diffuseRoughness.value=m.diffuseRoughness,m.diffuseRoughnessMap&&(g.diffuseRoughnessMap.value=m.diffuseRoughnessMap,t(m.diffuseRoughnessMap,g.diffuseRoughnessMapTransform))),m.sheen>0&&(g.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),g.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(g.sheenColorMap.value=m.sheenColorMap,t(m.sheenColorMap,g.sheenColorMapTransform)),m.sheenRoughnessMap&&(g.sheenRoughnessMap.value=m.sheenRoughnessMap,t(m.sheenRoughnessMap,g.sheenRoughnessMapTransform))),m.clearcoat>0&&(g.clearcoat.value=m.clearcoat,g.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(g.clearcoatMap.value=m.clearcoatMap,t(m.clearcoatMap,g.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,t(m.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(g.clearcoatNormalMap.value=m.clearcoatNormalMap,t(m.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===en&&g.clearcoatNormalScale.value.negate())),m.dispersion>0&&(g.dispersion.value=m.dispersion),m.retroreflectivity>0&&(g.retroreflectivity.value=m.retroreflectivity),m.iridescence>0&&(g.iridescence.value=m.iridescence,g.iridescenceIOR.value=m.iridescenceIOR,g.iridescenceThicknessMinimum.value=m.iridescenceThicknessMinimum,g.iridescenceThicknessMaximum.value=m.iridescenceThicknessMaximum,m.iridescenceMap&&(g.iridescenceMap.value=m.iridescenceMap,t(m.iridescenceMap,g.iridescenceMapTransform)),m.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=m.iridescenceThicknessMap,t(m.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),m.transmission>0&&(g.transmission.value=m.transmission,g.transmissionSamplerMap.value=b.texture,g.transmissionSamplerSize.value.set(b.width,b.height),m.transmissionMap&&(g.transmissionMap.value=m.transmissionMap,t(m.transmissionMap,g.transmissionMapTransform)),g.thickness.value=m.thickness,m.thicknessMap&&(g.thicknessMap.value=m.thicknessMap,t(m.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=m.attenuationDistance,g.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(g.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(g.anisotropyMap.value=m.anisotropyMap,t(m.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=m.specularIntensity,g.specularColor.value.copy(m.specularColor),m.specularColorMap&&(g.specularColorMap.value=m.specularColorMap,t(m.specularColorMap,g.specularColorMapTransform)),m.specularIntensityMap&&(g.specularIntensityMap.value=m.specularIntensityMap,t(m.specularIntensityMap,g.specularIntensityMapTransform))}function x(g,m){m.matcap&&(g.matcap.value=m.matcap)}function M(g,m){let b=e.get(m).light;g.referencePosition.value.setFromMatrixPosition(b.matrixWorld),g.nearDistance.value=b.shadow.camera.near,g.farDistance.value=b.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function D_(n,e,t,i){let s={},r={};function a(b,C){let w=C.program;i.uniformBlockBinding(b,w,s[b.id])}function o(b,C){let w=s[b.id];w===void 0&&(x(b),w=l(b),s[b.id]=w,b.addEventListener("dispose",g));let R=C.program;i.updateUBOMapping(b,R);let A=e.render.frame;r[b.id]!==A&&(c(b),r[b.id]=A)}function l(b){let C=n.createBuffer(),w=b.__size,R=b.usage;return n.bindBuffer(n.UNIFORM_BUFFER,C),n.bufferData(n.UNIFORM_BUFFER,w,R),n.bindBuffer(n.UNIFORM_BUFFER,null),C}function c(b){let C=s[b.id],w=b.uniforms,R=b.__cache;n.bindBuffer(n.UNIFORM_BUFFER,C);for(let A=0,_=w.length;A<_;A++){let S=w[A];if(Array.isArray(S))for(let B=0,N=S.length;B<N;B++)u(S[B],A,B,R);else u(S,A,0,R)}n.bindBuffer(n.UNIFORM_BUFFER,null)}function u(b,C,w,R){if(f(b,C,w,R)===!0){let A=b.__offset,_=b.value;if(Array.isArray(_)){let S=0;for(let B=0;B<_.length;B++){let N=_[B],O=M(N,!0);d(N,b.__data,S),S+=O.storage/Float32Array.BYTES_PER_ELEMENT}}else d(_,b.__data,0);n.bufferSubData(n.UNIFORM_BUFFER,A,b.__data)}}function d(b,C,w){typeof b=="number"||typeof b=="boolean"?C[w]=b:b.isMatrix3?(C[w]=b.elements[0],C[w+1]=b.elements[1],C[w+2]=b.elements[2],C[w+3]=0,C[w+4]=b.elements[3],C[w+5]=b.elements[4],C[w+6]=b.elements[5],C[w+7]=0,C[w+8]=b.elements[6],C[w+9]=b.elements[7],C[w+10]=b.elements[8],C[w+11]=0):ArrayBuffer.isView(b)?C.set(b.subarray(0,C.length-w),w):b.toArray(C,w)}function f(b,C,w,R){let A=b.value,_=C+"_"+w;if(Array.isArray(A)){R[_]===void 0&&(R[_]=[]);let S=R[_],B=!1;for(let N=0;N<A.length;N++)p(A[N],S,N)===!0&&(B=!0);return B}return p(A,R,_)}function p(b,C,w){if(C[w]===void 0)return typeof b=="number"||typeof b=="boolean"?C[w]=b:ArrayBuffer.isView(b)?C[w]=b.slice():C[w]=b.clone(),!0;{let R=C[w];if(typeof b=="number"||typeof b=="boolean"){if(R!==b)return C[w]=b,!0}else{if(ArrayBuffer.isView(b))return!0;if(R.equals(b)===!1)return R.copy(b),!0}}return!1}function x(b){let C=b.uniforms,w=0,R=16;for(let _=0,S=C.length;_<S;_++){let B=Array.isArray(C[_])?C[_]:[C[_]];for(let N=0,O=B.length;N<O;N++){let k=B[N],Z=Array.isArray(k.value)?k.value:[k.value],L=Array.isArray(C[_])||Array.isArray(k.value),J=w;for(let K=0,se=Z.length;K<se;K++){let q=Z[K],E=M(q,L),P=w%R,U=P%E.boundary,X=P+U;w+=U,X!==0&&R-X<E.storage&&(w+=R-X),K===0&&(J=w),w+=E.storage}let $=k.type==="int"?Int32Array:k.type==="uint"?Uint32Array:Float32Array;k.__data=new $((w-J)/Float32Array.BYTES_PER_ELEMENT),k.__offset=J}}let A=w%R;return A>0&&(w+=R-A),b.__size=w,b.__cache={},this}function M(b,C){let w={boundary:0,storage:0};return typeof b=="number"||typeof b=="boolean"?(w.boundary=4,w.storage=4):b.isVector2?(w.boundary=8,w.storage=8):b.isVector3||b.isColor?(w.boundary=16,w.storage=12):b.isVector4?(w.boundary=16,w.storage=16):b.isMatrix3?(w.boundary=16,w.storage=48):b.isMatrix4?(w.boundary=16,w.storage=64):b.isTexture?Be("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(b)?(w.boundary=16,w.storage=b.byteLength):Be("WebGLRenderer: Unsupported uniform value type.",b),C===!0&&(w.boundary=16,w.storage=Math.ceil(w.storage/16)*16),w}function g(b){let C=b.target;C.removeEventListener("dispose",g),n.deleteBuffer(s[C.id]),delete s[C.id],delete r[C.id]}function m(){for(let b in s)n.deleteBuffer(s[b]);s={},r={}}return{bind:a,update:o,dispose:m}}var N_=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),ii=null;function U_(){return ii===null&&(ii=new yo(N_,16,16,Gi,Xn),ii.name="DFG_LUT",ii.minFilter=jt,ii.magFilter=jt,ii.wrapS=Qn,ii.wrapT=Qn,ii.generateMipmaps=!1,ii.needsUpdate=!0),ii}var Il=class{constructor(e={}){let{canvas:t=Af(),context:i=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:f=!1,outputBufferType:p=an}=e;this.isWebGLRenderer=!0;let x;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");x=i.getContextAttributes().alpha}else x=a;let M=p,g=new Set([Zo,Yo,qo]),m=new Set([an,Vn,ir,fs,Wo,Xo]),b=new Uint32Array(4),C=new Int32Array(4),w={textures:[],min:[],max:[],resolution:[]},R=null,A=null,_=[],S=[],B=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=ni,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let N=this,O=!1,k=null,Z=null,L=null,J=null;this._outputColorSpace=$t;let $=0,K=0,se=null,q=-1,E=null,P=new bt,U=new bt,X=null,W=new ze(0),Q=0,oe=t.width,Te=t.height,he=1,le=null,Ae=null,me=new bt(0,0,oe,Te),Oe=new bt(0,0,oe,Te),ot=!1,qe=new Fi,kt=new vo,It=!1,sn=!1,St=new ct,$n=new z,Nt=new bt,_n={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},yn=!1;function vn(){return se===null?he:1}let F=i;function Mn(v,D){return t.getContext(v,D)}let vt,Mt,ye,Pt,Ue,Ge,T,y,G,re,ie,ue,xe,ee,te,de,I,ne,j,pe,ce,fe,Le;try{let v={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:u,failIfMajorPerformanceCaveat:d};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"187"}`),t.addEventListener("webglcontextlost",Ne,!1),t.addEventListener("webglcontextrestored",Xe,!1),t.addEventListener("webglcontextcreationerror",ve,!1),F===null){let D="webgl2";if(F=Mn(D,v),F===null)throw Mn(D)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Ye()}catch(v){throw t.removeEventListener("webglcontextlost",Ne,!1),t.removeEventListener("webglcontextrestored",Xe,!1),t.removeEventListener("webglcontextcreationerror",ve,!1),ke("WebGLRenderer: "+v.message),v}function Ye(){vt=new qg(F),vt.init(),ce=new R_(F,vt),Mt=new Ug(F,vt,e,ce),ye=new E_(F,vt),Mt.reversedDepthBuffer&&f&&ye.buffers.depth.setReversed(!0),Z=F.createFramebuffer(),L=F.createFramebuffer(),J=F.createFramebuffer(),Pt=new Jg(F),Ue=new f_,Ge=new A_(F,vt,ye,Ue,Mt,ce,Pt),T=new Xg(N),y=new $p(F),fe=new Dg(F,y),G=new Yg(F,y,Pt,fe),re=new $g(F,G,y,fe,Pt),ne=new Kg(F,Mt,Ge),te=new Fg(Ue),ie=new u_(N,T,vt,Mt,fe,te),ue=new L_(N,Ue),xe=new p_,ee=new v_(vt),I=new Lg(N,T,ye,re,x,l),de=new T_(N,re,Mt),Le=new D_(F,Pt,Mt,ye),j=new Ng(F,vt,Pt),pe=new Zg(F,vt,Pt),Pt.programs=ie.programs,N.capabilities=Mt,N.extensions=vt,N.properties=Ue,N.renderLists=xe,N.shadowMap=de,N.state=ye,N.info=Pt}M!==an&&(B=new Qg(M,t.width,t.height,o,s,r));let ae=new Dh(N,F);this.xr=ae,this.getContext=function(){return F},this.getContextAttributes=function(){return F.getContextAttributes()},this.forceContextLoss=function(){let v=vt.get("WEBGL_lose_context");v&&v.loseContext()},this.forceContextRestore=function(){let v=vt.get("WEBGL_lose_context");v&&v.restoreContext()},this.getPixelRatio=function(){return he},this.setPixelRatio=function(v){v!==void 0&&(he=v,this.setSize(oe,Te,!1))},this.getSize=function(v){return v.set(oe,Te)},this.setSize=function(v,D,Y=!0){if(ae.isPresenting){Be("WebGLRenderer: Can't change size while VR device is presenting.");return}oe=v,Te=D,t.width=Math.floor(v*he),t.height=Math.floor(D*he),Y===!0&&(t.style.width=v+"px",t.style.height=D+"px"),B!==null&&B.setSize(t.width,t.height),this.setViewport(0,0,v,D)},this.getDrawingBufferSize=function(v){return v.set(oe*he,Te*he).floor()},this.setDrawingBufferSize=function(v,D,Y){oe=v,Te=D,he=Y,t.width=Math.floor(v*Y),t.height=Math.floor(D*Y),this.setViewport(0,0,v,D)},this.setEffects=function(v){if(M===an){ke("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(v){for(let D=0;D<v.length;D++)if(v[D].isOutputPass===!0){Be("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}B.setEffects(v||[])},this.getCurrentViewport=function(v){return v.copy(P)},this.getViewport=function(v){return v.copy(me)},this.setViewport=function(v,D,Y,H){v.isVector4?me.set(v.x,v.y,v.z,v.w):me.set(v,D,Y,H),ye.viewport(P.copy(me).multiplyScalar(vn()).round())},this.getScissor=function(v){return v.copy(Oe)},this.setScissor=function(v,D,Y,H){v.isVector4?Oe.set(v.x,v.y,v.z,v.w):Oe.set(v,D,Y,H),ye.scissor(U.copy(Oe).multiplyScalar(vn()).round())},this.getScissorTest=function(){return ot},this.setScissorTest=function(v){ye.setScissorTest(ot=v)},this.setOpaqueSort=function(v){le=v},this.setTransparentSort=function(v){Ae=v},this.getClearColor=function(v){return v.copy(I.getClearColor())},this.setClearColor=function(){I.setClearColor(...arguments)},this.getClearAlpha=function(){return I.getClearAlpha()},this.setClearAlpha=function(){I.setClearAlpha(...arguments)},this.clear=function(v=!0,D=!0,Y=!0){let H=0;if(v){let V=!1;if(se!==null){let _e=se.texture.format;V=g.has(_e)}if(V){let _e=se.texture.type,Ee=m.has(_e),ge=I.getClearColor(),be=I.getClearAlpha(),Ie=ge.r,Ve=ge.g,Ke=ge.b;Ee?(b[0]=Ie,b[1]=Ve,b[2]=Ke,b[3]=be,F.clearBufferuiv(F.COLOR,0,b)):(C[0]=Ie,C[1]=Ve,C[2]=Ke,C[3]=be,F.clearBufferiv(F.COLOR,0,C))}else H|=F.COLOR_BUFFER_BIT}D&&(H|=F.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),Y&&(H|=F.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),H!==0&&F.clear(H)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(v){v.setRenderer(this),k=v},this.dispose=function(){t.removeEventListener("webglcontextlost",Ne,!1),t.removeEventListener("webglcontextrestored",Xe,!1),t.removeEventListener("webglcontextcreationerror",ve,!1),I.dispose(),xe.dispose(),ee.dispose(),Ge.dispose(),Ue.dispose(),T.dispose(),re.dispose(),G.dispose(),fe.dispose(),Le.dispose(),ie.dispose(),ae.dispose(),ae.removeEventListener("sessionstart",cu),ae.removeEventListener("sessionend",hu),ji.stop()};function Ne(v){v.preventDefault(),Pr("WebGLRenderer: Context Lost."),O=!0}function Xe(){Pr("WebGLRenderer: Context Restored."),O=!1;let v=Pt.autoReset,D=de.enabled,Y=de.autoUpdate,H=de.needsUpdate,V=de.type;Ye(),Pt.autoReset=v,de.enabled=D,de.autoUpdate=Y,de.needsUpdate=H,de.type=V}function ve(v){ke("WebGLRenderer: A WebGL context could not be created. Reason: ",v.statusMessage)}function lt(v){let D=v.target;D.removeEventListener("dispose",lt),Ut(D)}function Ut(v){Ai(v),Ue.remove(v)}function Ai(v){let D=Ue.get(v).programs;D!==void 0&&(D.forEach(function(Y){ie.releaseProgram(Y)}),v.isShaderMaterial&&ie.releaseShaderCache(v))}this.renderBufferDirect=function(v,D,Y,H,V,_e){D===null&&(D=_n);let Ee=V.isMesh&&V.matrixWorld.determinantAffine()<0,ge=fp(v,D,Y,H,V);ye.setMaterial(H,Ee);let be=Y.index,Ie=1;if(H.wireframe===!0){if(be=G.getWireframeAttribute(Y),be===void 0)return;Ie=2}let Ve=Y.drawRange,Ke=Y.attributes.position,Re=Ve.start*Ie,$e=(Ve.start+Ve.count)*Ie;_e!==null&&(Re=Math.max(Re,_e.start*Ie),$e=Math.min($e,(_e.start+_e.count)*Ie)),be!==null?(Re=Math.max(Re,0),$e=Math.min($e,be.count)):Ke!=null&&(Re=Math.max(Re,0),$e=Math.min($e,Ke.count));let Rt=$e-Re;if(Rt<0||Rt===1/0)return;fe.setup(V,H,ge,Y,be);let dt,ft=j;if(be!==null&&(dt=y.get(be),ft=pe,ft.setIndex(dt)),V.isMesh)H.wireframe===!0?(ye.setLineWidth(H.wireframeLinewidth*vn()),ft.setMode(F.LINES)):ft.setMode(F.TRIANGLES);else if(V.isLine){let Wt=H.linewidth;Wt===void 0&&(Wt=1),ye.setLineWidth(Wt*vn()),V.isLineSegments?ft.setMode(F.LINES):V.isLineLoop?ft.setMode(F.LINE_LOOP):ft.setMode(F.LINE_STRIP)}else V.isPoints?ft.setMode(F.POINTS):V.isSprite&&ft.setMode(F.TRIANGLES);if(V.isBatchedMesh)if(vt.get("WEBGL_multi_draw"))ft.renderMultiDraw(V._multiDrawStarts,V._multiDrawCounts,V._multiDrawCount);else{let Wt=V._multiDrawStarts,Ce=V._multiDrawCounts,Jt=V._multiDrawCount,rt=be?y.get(be).bytesPerElement:1,Qi=Ue.get(H).currentProgram.getUniforms();for(let Xt=0;Xt<Jt;Xt++)Qi.setValue(F,"_gl_DrawID",Xt),ft.render(Wt[Xt]/rt,Ce[Xt])}else if(V.isInstancedMesh)ft.renderInstances(Re,Rt,V.count);else if(Y.isInstancedBufferGeometry){let Wt=Y._maxInstanceCount!==void 0?Y._maxInstanceCount:1/0,Ce=Math.min(Y.instanceCount,Wt);ft.renderInstances(Re,Rt,Ce)}else ft.render(Re,Rt)};function lu(v,D,Y,H){k!==null&&v.isNodeMaterial&&k.setObject(H,v),It===!0&&te.setState(v,Y,!1),v.transparent===!0&&v.side===An&&v.forceSinglePass===!1?(v.side=en,v.needsUpdate=!0,xr(v,D,H),v.side=ki,v.needsUpdate=!0,xr(v,D,H),v.side=An):xr(v,D,H)}this.compile=function(v,D,Y=null){Y===null&&(Y=v),k!==null&&k.renderStart(v,D,Y),A=ee.get(Y),A.init(D),S.push(A),Y.traverseVisible(function(V){V.isLight&&V.layers.test(D.layers)&&(A.pushLight(V),V.castShadow&&A.pushShadow(V))}),v!==Y&&v.traverseVisible(function(V){V.isLight&&V.layers.test(D.layers)&&(A.pushLight(V),V.castShadow&&A.pushShadow(V))}),A.setupLights(),k!==null&&k.updateLights(A.state.lightsArray),sn=this.localClippingEnabled,It=te.init(this.clippingPlanes,sn),It===!0&&te.setGlobalState(this.clippingPlanes,D),k!==null&&de.render(A.state.shadowsArray,Y,D);let H=new Set;return v.traverse(function(V){if(!(V.isMesh||V.isPoints||V.isLine||V.isSprite))return;let _e=V.material;if(_e)if(Array.isArray(_e))for(let Ee=0;Ee<_e.length;Ee++){let ge=_e[Ee];lu(ge,Y,D,V),H.add(ge)}else lu(_e,Y,D,V),H.add(_e)}),A=S.pop(),k!==null&&k.renderEnd(),H},this.compileAsync=function(v,D,Y=null){let H=this.compile(v,D,Y);return new Promise(V=>{function _e(){if(H.forEach(function(Ee){let be=Ue.get(Ee).currentProgram;(be===void 0||be.isReady())&&H.delete(Ee)}),H.size===0){V(v);return}setTimeout(_e,10)}vt.get("KHR_parallel_shader_compile")!==null?_e():setTimeout(_e,10)})};let cc=null;function hp(v){cc&&cc(v)}function cu(){ji.stop()}function hu(){ji.start()}let ji=new ad;ji.setAnimationLoop(hp),typeof self<"u"&&ji.setContext(self),this.setAnimationLoop=function(v){cc=v,ae.setAnimationLoop(v),v===null?ji.stop():ji.start()},ae.addEventListener("sessionstart",cu),ae.addEventListener("sessionend",hu),this.render=function(v,D){if(D!==void 0&&D.isCamera!==!0){ke("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(O===!0)return;k!==null&&k.renderStart(v,D);let Y=ae.enabled===!0&&ae.isPresenting===!0,H=B!==null&&(se===null||Y)&&B.begin(N,se);if(v.matrixWorldAutoUpdate===!0&&v.updateMatrixWorld(),D.parent===null&&D.matrixWorldAutoUpdate===!0&&D.updateMatrixWorld(),ae.enabled===!0&&ae.isPresenting===!0&&(B===null||B.isCompositing()===!1)&&(ae.cameraAutoUpdate===!0&&ae.updateCamera(D),D=ae.getCamera()),v.isScene===!0&&v.onBeforeRender(N,v,D,se),A=ee.get(v,S.length),A.init(D),A.state.textureUnits=Ge.getTextureUnits(),S.push(A),St.multiplyMatrices(D.projectionMatrix,D.matrixWorldInverse),D.isArrayCamera?kt.setFromArrayCamera(D):qe.setFromProjectionMatrix(St,Sn,D.reversedDepth),sn=this.localClippingEnabled,It=te.init(this.clippingPlanes,sn),R=xe.get(v,_.length),R.init(),_.push(R),this.info.render.frame++,ae.enabled===!0&&ae.isPresenting===!0){let Ee=N.xr.getDepthSensingMesh();Ee!==null&&hc(Ee,D,-1/0,N.sortObjects)}hc(v,D,0,N.sortObjects),R.finish(),k!==null&&k.updateLights(A.state.lightsArray),N.sortObjects===!0&&R.sort(le,Ae),yn=ae.enabled===!1||ae.isPresenting===!1||ae.hasDepthSensing()===!1,yn&&I.addToRenderList(R,v),this.info.autoReset===!0&&this.info.reset(),It===!0&&te.beginShadows();let V=A.state.shadowsArray;if(de.render(V,v,D),It===!0&&te.endShadows(),(H&&B.hasRenderPass())===!1){let Ee=R.opaque,ge=R.transmissive;if(A.setupLights(),D.isArrayCamera){let be=D.cameras;if(ge.length>0)for(let Ie=0,Ve=be.length;Ie<Ve;Ie++){let Ke=be[Ie];fu(Ee,ge,v,Ke)}yn&&I.render(v);for(let Ie=0,Ve=be.length;Ie<Ve;Ie++){let Ke=be[Ie];uu(R,v,Ke,Ke.viewport)}}else ge.length>0&&fu(Ee,ge,v,D),yn&&I.render(v),uu(R,v,D)}se!==null&&K===0&&(Ge.updateMultisampleRenderTarget(se),Ge.updateRenderTargetMipmap(se)),H&&B.end(N),v.isScene===!0&&v.onAfterRender(N,v,D),fe.resetDefaultState(),q=-1,E=null,S.pop(),S.length>0?(A=S[S.length-1],Ge.setTextureUnits(A.state.textureUnits),It===!0&&te.setGlobalState(N.clippingPlanes,A.state.camera)):A=null,_.pop(),_.length>0?R=_[_.length-1]:R=null,k!==null&&k.renderEnd()};function hc(v,D,Y,H){if(v.visible===!1)return;if(v.layers.test(D.layers)){if(v.isGroup)Y=v.renderOrder;else if(v.isLOD)v.autoUpdate===!0&&v.update(D);else if(v.isLight)A.pushLight(v),v.castShadow&&A.pushShadow(v);else if(v.isSprite){let Ee=D.isArrayCamera?kt:qe;if(!v.frustumCulled||v.intersectsFrustum(Ee)){H&&Nt.setFromMatrixPosition(v.matrixWorld).applyMatrix4(St);let ge=re.update(v),be=v.material;be.visible&&R.push(v,ge,be,Y,Nt.z,null,D)}}else if(v.isMesh||v.isLine||v.isPoints){let Ee=D.isArrayCamera?kt:qe;if(!v.frustumCulled||v.intersectsFrustum(Ee)){let ge=re.update(v),be=v.material;if(H&&(v.boundingSphere!==void 0?(v.boundingSphere===null&&v.computeBoundingSphere(),Nt.copy(v.boundingSphere.center)):(ge.boundingSphere===null&&ge.computeBoundingSphere(),Nt.copy(ge.boundingSphere.center)),Nt.applyMatrix4(v.matrixWorld).applyMatrix4(St)),Array.isArray(be)){let Ie=ge.groups;for(let Ve=0,Ke=Ie.length;Ve<Ke;Ve++){let Re=Ie[Ve],$e=be[Re.materialIndex];$e&&$e.visible&&R.push(v,ge,$e,Y,Nt.z,Re,D)}}else be.visible&&R.push(v,ge,be,Y,Nt.z,null,D)}}}let _e=v.children;for(let Ee=0,ge=_e.length;Ee<ge;Ee++)hc(_e[Ee],D,Y,H)}function uu(v,D,Y,H){let{opaque:V,transmissive:_e,transparent:Ee}=v;A.setupLightsView(Y),It===!0&&te.setGlobalState(N.clippingPlanes,Y),H&&ye.viewport(P.copy(H)),V.length>0&&Ra(V,D,Y),_e.length>0&&Ra(_e,D,Y),Ee.length>0&&Ra(Ee,D,Y),ye.buffers.depth.setTest(!0),ye.buffers.depth.setMask(!0),ye.buffers.color.setMask(!0),ye.setPolygonOffset(!1)}function fu(v,D,Y,H){if((Y.isScene===!0?Y.overrideMaterial:null)!==null)return;if(A.state.transmissionRenderTarget[H.id]===void 0){let Re=vt.has("EXT_color_buffer_half_float")||vt.has("EXT_color_buffer_float");A.state.transmissionRenderTarget[H.id]=new un(1,1,{generateMipmaps:!0,type:Re?Xn:an,minFilter:vi,samples:Math.max(4,Mt.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:je.workingColorSpace})}let _e=A.state.transmissionRenderTarget[H.id],Ee=H.viewport||P;_e.setSize(Ee.z*N.transmissionResolutionScale,Ee.w*N.transmissionResolutionScale);let ge=N.getRenderTarget(),be=N.getActiveCubeFace(),Ie=N.getActiveMipmapLevel();N.setRenderTarget(_e),N.getClearColor(W),Q=N.getClearAlpha(),Q<1&&N.setClearColor(16777215,.5),N.clear(),yn&&I.render(Y);let Ve=N.toneMapping;N.toneMapping=ni;let Ke=H.viewport;if(H.viewport!==void 0&&(H.viewport=void 0),A.setupLightsView(H),It===!0&&te.setGlobalState(N.clippingPlanes,H),Ra(v,Y,H),Ge.updateMultisampleRenderTarget(_e),Ge.updateRenderTargetMipmap(_e),vt.has("WEBGL_multisampled_render_to_texture")===!1){let Re=!1;for(let $e=0,Rt=D.length;$e<Rt;$e++){let dt=D[$e],{object:ft,geometry:Wt,material:Ce,group:Jt}=dt;if(Ce.side===An&&ft.layers.test(H.layers)){let rt=Ce.side;Ce.side=en,Ce.needsUpdate=!0,du(ft,Y,H,Wt,Ce,Jt),Ce.side=rt,Ce.needsUpdate=!0,Re=!0}}Re===!0&&(Ge.updateMultisampleRenderTarget(_e),Ge.updateRenderTargetMipmap(_e))}N.setRenderTarget(ge,be,Ie),N.setClearColor(W,Q),Ke!==void 0&&(H.viewport=Ke),N.toneMapping=Ve}function Ra(v,D,Y){let H=D.isScene===!0?D.overrideMaterial:null;for(let V=0,_e=v.length;V<_e;V++){let Ee=v[V],{object:ge,geometry:be,group:Ie}=Ee,Ve=Ee.material;Ve.allowOverride===!0&&H!==null&&(Ve=H),ge.layers.test(Y.layers)&&du(ge,D,Y,be,Ve,Ie)}}function du(v,D,Y,H,V,_e){k!==null&&V.isNodeMaterial&&k.setObject(v,V),v.onBeforeRender(N,D,Y,H,V,_e),v.modelViewMatrix.multiplyMatrices(Y.matrixWorldInverse,v.matrixWorld),v.normalMatrix.getNormalMatrix(v.modelViewMatrix),V.onBeforeRender(N,D,Y,H,v,_e),V.transparent===!0&&V.side===An&&V.forceSinglePass===!1?(V.side=en,V.needsUpdate=!0,N.renderBufferDirect(Y,D,H,V,v,_e),V.side=ki,V.needsUpdate=!0,N.renderBufferDirect(Y,D,H,V,v,_e),V.side=An):N.renderBufferDirect(Y,D,H,V,v,_e),v.onAfterRender(N,D,Y,H,V,_e)}function pu(v){let D=0;for(let Y of v)Y.texture!==null&&D++;return D}function xr(v,D,Y){D.isScene!==!0&&(D=_n);let H=Ue.get(v),V=A.state.lights,_e=A.state.shadowsArray,Ee=V.state.version,ge=ie.getParameters(v,V.state,_e,D,Y,A.state.lightProbeGridArray),be=ie.getProgramCacheKey(ge),Ie=H.programs;H.environment=v.isMeshStandardMaterial||v.isMeshLambertMaterial||v.isMeshPhongMaterial?D.environment:null,H.fog=D.fog;let Ve=v.isMeshStandardMaterial||v.isMeshLambertMaterial&&!v.envMap||v.isMeshPhongMaterial&&!v.envMap;H.envMap=T.get(v.envMap||H.environment,Ve),H.envMapRotation=H.environment!==null&&v.envMap===null?D.environmentRotation:v.envMapRotation,Ie===void 0&&(v.addEventListener("dispose",lt),Ie=new Map,H.programs=Ie,H.programVariants=new Map);let Ke=Ie.get(be);if(Ke!==void 0){if(H.currentProgram===Ke&&H.lightsStateVersion===Ee)return gu(v,ge),Ke}else ge.uniforms=ie.getUniforms(v),k!==null&&v.isNodeMaterial&&k.build(v,Y,ge),v.onBeforeCompile(ge,N),Ke=ie.acquireProgram(ge,be),Ie.set(be,Ke),H.uniforms=ge.uniforms;let Re=H.uniforms;return(!v.isShaderMaterial&&!v.isRawShaderMaterial||v.clipping===!0)&&(Re.clippingPlanes=te.uniform),gu(v,ge),H.needsLights=pp(v),H.lightsStateVersion=Ee,H.needsLights&&(Re.ambientLightColor.value=V.state.ambient,Re.lightProbe.value=V.state.probe,Re.sunLights.value=V.state.sun,Re.sunLightShadows.value=V.state.sunShadow,Re.directionalLights.value=V.state.directional,Re.directionalLightShadows.value=V.state.directionalShadow,Re.spotLights.value=V.state.spot,Re.spotLightShadows.value=V.state.spotShadow,Re.rectAreaLights.value=V.state.rectArea,Re.ltc_1.value=V.state.rectAreaLTC1,Re.ltc_2.value=V.state.rectAreaLTC2,Re.pointLights.value=V.state.point,Re.pointLightShadows.value=V.state.pointShadow,Re.hemisphereLights.value=V.state.hemi,Re.sunShadowMatrix.value=V.state.sunShadowMatrix,Re.sunShadowCascade.value=V.state.sunShadowCascade,Re.directionalShadowMatrix.value=V.state.directionalShadowMatrix,Re.spotLightMatrix.value=V.state.spotLightMatrix,Re.spotLightMap.value=V.state.spotLightMap,Re.pointShadowMatrix.value=V.state.pointShadowMatrix),H.numLightProbeGrids=pu(A.state.lightProbeGridArray),H.currentProgram=Ke,H.uniformsList=null,Ke}function up(v,D,Y,H,V){let _e=Ue.get(v),Ee=_e.currentProgram.id+","+H+","+V,ge=_e.programVariants.get(Ee);return ge===void 0?(ge=xr(v,D,Y),_e.programVariants.set(Ee,ge)):(_e.currentProgram=ge,_e.uniformsList=null,_e.outputColorSpace=H,_e.toneMapping=V),ge}function mu(v){if(v.uniformsList===null){let D=v.currentProgram.getUniforms();v.uniformsList=sr.seqWithValue(D.seq,v.uniforms)}return v.uniformsList}function gu(v,D){let Y=Ue.get(v);Y.outputColorSpace=D.outputColorSpace,Y.batching=D.batching,Y.batchingColor=D.batchingColor,Y.instancing=D.instancing,Y.instancingColor=D.instancingColor,Y.instancingMorph=D.instancingMorph,Y.skinning=D.skinning,Y.morphTargets=D.morphTargets,Y.morphNormals=D.morphNormals,Y.morphColors=D.morphColors,Y.morphTargetsCount=D.morphTargetsCount,Y.numClippingPlanes=D.numClippingPlanes,Y.numIntersection=D.numClipIntersection,Y.vertexAlphas=D.vertexAlphas,Y.vertexTangents=D.vertexTangents,Y.toneMapping=D.toneMapping}function fp(v,D,Y,H,V){D.isScene!==!0&&(D=_n),Ge.resetTextureUnits();let _e=D.fog,Ee=H.isMeshStandardMaterial||H.isMeshLambertMaterial||H.isMeshPhongMaterial?D.environment:null,ge=se===null?N.outputColorSpace:se.isXRRenderTarget===!0?se.texture.colorSpace:je.workingColorSpace,be=H.isMeshStandardMaterial||H.isMeshLambertMaterial&&!H.envMap||H.isMeshPhongMaterial&&!H.envMap,Ie=T.get(H.envMap||Ee,be),Ve=H.vertexColors===!0&&!!Y.attributes.color&&Y.attributes.color.itemSize===4,Ke=!!Y.attributes.tangent&&(!!H.normalMap||H.anisotropy>0),Re=!!Y.morphAttributes.position,$e=!!Y.morphAttributes.normal,Rt=!!Y.morphAttributes.color,dt=ni;H.toneMapped&&(se===null||se.isXRRenderTarget===!0)&&(dt=N.toneMapping);let ft=Y.morphAttributes.position||Y.morphAttributes.normal||Y.morphAttributes.color,Wt=ft!==void 0?ft.length:0,Ce=Ue.get(H),Jt=A.state.lights;if(It===!0&&(sn===!0||v!==E)){let wt=v===E&&H.id===q;te.setState(H,v,wt)}let rt=!1,Qi=!1;H.version===Ce.__version?Ce.needsLights&&Ce.lightsStateVersion!==Jt.state.version||V.isBatchedMesh&&Ce.batching===!1||!V.isBatchedMesh&&Ce.batching===!0||V.isBatchedMesh&&Ce.batchingColor===!0&&V._colorsTexture===null||V.isBatchedMesh&&Ce.batchingColor===!1&&V._colorsTexture!==null||V.isInstancedMesh&&Ce.instancing===!1||!V.isInstancedMesh&&Ce.instancing===!0||V.isSkinnedMesh&&Ce.skinning===!1||!V.isSkinnedMesh&&Ce.skinning===!0||V.isInstancedMesh&&Ce.instancingColor===!0&&V.instanceColor===null||V.isInstancedMesh&&Ce.instancingColor===!1&&V.instanceColor!==null||V.isInstancedMesh&&Ce.instancingMorph===!0&&V.morphTexture===null||V.isInstancedMesh&&Ce.instancingMorph===!1&&V.morphTexture!==null||Ce.envMap!==Ie||H.fog===!0&&Ce.fog!==_e||Ce.numClippingPlanes!==void 0&&(Ce.numClippingPlanes!==te.numPlanes||Ce.numIntersection!==te.numIntersection)||Ce.vertexAlphas!==Ve||Ce.vertexTangents!==Ke||Ce.morphTargets!==Re||Ce.morphNormals!==$e||Ce.morphColors!==Rt||Ce.morphTargetsCount!==Wt||Ce.numLightProbeGrids!==pu(A.state.lightProbeGridArray)?rt=!0:(Ce.outputColorSpace!==ge||Ce.toneMapping!==dt)&&(Qi=!0):(rt=!0,Ce.__version=H.version);let Xt=Ce.currentProgram;(rt===!0||Qi===!0)&&(Xt=Qi===!0?up(H,D,V,ge,dt):xr(H,D,V),k&&H.isNodeMaterial&&k.onUpdateProgram(H,Xt,Ce));let Ca=!1,Ri=!1,es=!1,st=Xt.getUniforms(),Ht=Ce.uniforms;if(ye.useProgram(Xt.program)&&(Ca=!0,Ri=!0,es=!0),H.id!==q&&(q=H.id,Ri=!0),Ca||E!==v){ye.buffers.depth.getReversed()&&v.reversedDepth!==!0&&(v._reversedDepth=!0,v.updateProjectionMatrix()),st.setValue(F,"projectionMatrix",v.projectionMatrix),st.setValue(F,"viewMatrix",v.matrixWorldInverse);let Ft=st.map.cameraPosition;Ft!==void 0&&Ft.setValue(F,$n.setFromMatrixPosition(v.matrixWorld)),Mt.logarithmicDepthBuffer&&st.setValue(F,"logDepthBufFC",2/(Math.log(v.far+1)/Math.LN2)),(H.isMeshPhongMaterial||H.isMeshToonMaterial||H.isMeshLambertMaterial||H.isMeshBasicMaterial||H.isMeshStandardMaterial||H.isShaderMaterial)&&st.setValue(F,"isOrthographic",v.isOrthographicCamera===!0),E!==v&&(E=v,Ri=!0,es=!0)}if(Ce.needsLights&&(Jt.state.sunShadowMap.length>0&&st.setValue(F,"sunShadowMap",Jt.state.sunShadowMap,Ge),Jt.state.directionalShadowMap.length>0&&st.setValue(F,"directionalShadowMap",Jt.state.directionalShadowMap,Ge),Jt.state.spotShadowMap.length>0&&st.setValue(F,"spotShadowMap",Jt.state.spotShadowMap,Ge),Jt.state.pointShadowMap.length>0&&st.setValue(F,"pointShadowMap",Jt.state.pointShadowMap,Ge)),V.isSkinnedMesh){st.setOptional(F,V,"bindMatrix"),st.setOptional(F,V,"bindMatrixInverse");let wt=V.skeleton;wt&&(wt.boneTexture===null&&wt.computeBoneTexture(),st.setValue(F,"boneTexture",wt.boneTexture,Ge))}V.isBatchedMesh&&(st.setOptional(F,V,"batchingTexture"),st.setValue(F,"batchingTexture",V._matricesTexture,Ge),st.setOptional(F,V,"batchingIdTexture"),st.setValue(F,"batchingIdTexture",V._indirectTexture,Ge),st.setOptional(F,V,"batchingColorTexture"),V._colorsTexture!==null&&st.setValue(F,"batchingColorTexture",V._colorsTexture,Ge));let Un=Y.morphAttributes;if((Un.position!==void 0||Un.normal!==void 0||Un.color!==void 0)&&ne.update(V,Y,Xt),(Ri||Ce.receiveShadow!==V.receiveShadow)&&(Ce.receiveShadow=V.receiveShadow,st.setValue(F,"receiveShadow",V.receiveShadow)),(H.isMeshStandardMaterial||H.isMeshLambertMaterial||H.isMeshPhongMaterial)&&H.envMap===null&&D.environment!==null&&(Ht.envMapIntensity.value=D.environmentIntensity),Ht.dfgLUT!==void 0&&(Ht.dfgLUT.value=U_()),Ri){if(st.setValue(F,"toneMappingExposure",N.toneMappingExposure),Ce.needsLights&&dp(Ht,es),_e&&H.fog===!0&&ue.refreshFogUniforms(Ht,_e),ue.refreshMaterialUniforms(Ht,H,he,Te,A.state.transmissionRenderTarget[v.id]),Ce.needsLights&&Ce.numLightProbeGrids>0){let wt=w,Ft=0;for(let ci of A.state.lightProbeGridArray)ci.texture!==null&&(wt.textures[Ft]=ci.texture,wt.min[Ft]=ci.boundingBox.min,wt.max[Ft]=ci.boundingBox.max,wt.resolution[Ft]=ci.resolution,Ft++);for(let ci in wt)wt[ci].length=Ft;Ht.probesSH.value=wt.textures,Ht.probesMin.value=wt.min,Ht.probesMax.value=wt.max,Ht.probesResolution.value=wt.resolution}sr.upload(F,mu(Ce),Ht,Ge)}if(H.isShaderMaterial&&H.uniformsNeedUpdate===!0&&(sr.upload(F,mu(Ce),Ht,Ge),H.uniformsNeedUpdate=!1),H.isSpriteMaterial&&st.setValue(F,"center",V.center),st.setValue(F,"modelViewMatrix",V.modelViewMatrix),st.setValue(F,"normalMatrix",V.normalMatrix),st.setValue(F,"modelMatrix",V.matrixWorld),H.uniformsGroups!==void 0){let wt=H.uniformsGroups;for(let Ft=0,ci=wt.length;Ft<ci;Ft++){let _u=wt[Ft];Le.update(_u,Xt),Le.bind(_u,Xt)}}return Xt}function dp(v,D){v.ambientLightColor.needsUpdate=D,v.lightProbe.needsUpdate=D,v.sunLights.needsUpdate=D,v.sunLightShadows.needsUpdate=D,v.directionalLights.needsUpdate=D,v.directionalLightShadows.needsUpdate=D,v.pointLights.needsUpdate=D,v.pointLightShadows.needsUpdate=D,v.spotLights.needsUpdate=D,v.spotLightShadows.needsUpdate=D,v.rectAreaLights.needsUpdate=D,v.hemisphereLights.needsUpdate=D}function pp(v){return v.isMeshLambertMaterial||v.isMeshToonMaterial||v.isMeshPhongMaterial||v.isMeshStandardMaterial||v.isShadowMaterial||v.isShaderMaterial&&v.lights===!0}this.getActiveCubeFace=function(){return $},this.getActiveMipmapLevel=function(){return K},this.getRenderTarget=function(){return se},this.setRenderTargetTextures=function(v,D,Y){let H=Ue.get(v);H.__autoAllocateDepthBuffer=v.resolveDepthBuffer===!1,H.__autoAllocateDepthBuffer===!1&&(H.__useRenderToTexture=!1),Ue.get(v.texture).__webglTexture=D,Ue.get(v.depthTexture).__webglTexture=H.__autoAllocateDepthBuffer?void 0:Y,H.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(v,D){let Y=Ue.get(v);Y.__webglFramebuffer=D,Y.__useDefaultFramebuffer=D===void 0},this.setRenderTarget=function(v,D=0,Y=0){se=v,$=D,K=Y;let H=null,V=!1,_e=!1;if(v){let ge=Ue.get(v);if(ge.__useDefaultFramebuffer!==void 0){ye.bindFramebuffer(F.FRAMEBUFFER,ge.__webglFramebuffer),P.copy(v.viewport),U.copy(v.scissor),X=v.scissorTest,ye.viewport(P),ye.scissor(U),ye.setScissorTest(X),q=-1;return}else if(ge.__webglFramebuffer===void 0)Ge.setupRenderTarget(v);else if(ge.__hasExternalTextures)Ge.rebindTextures(v,Ue.get(v.texture).__webglTexture,Ue.get(v.depthTexture).__webglTexture);else if(v.depthBuffer){let Ve=v.depthTexture;if(ge.__boundDepthTexture!==Ve){if(Ve!==null&&Ue.has(Ve)&&(v.width!==Ve.image.width||v.height!==Ve.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Ge.setupDepthRenderbuffer(v)}}let be=v.texture;(be.isData3DTexture||be.isDataArrayTexture||be.isCompressedArrayTexture)&&(_e=!0);let Ie=Ue.get(v).__webglFramebuffer;v.isWebGLCubeRenderTarget?(Array.isArray(Ie[D])?H=Ie[D][Y]:H=Ie[D],V=!0):v.samples>0&&Ge.useMultisampledRTT(v)===!1?H=Ue.get(v).__webglMultisampledFramebuffer:Array.isArray(Ie)?H=Ie[Y]:H=Ie,P.copy(v.viewport),U.copy(v.scissor),X=v.scissorTest}else P.copy(me).multiplyScalar(he).floor(),U.copy(Oe).multiplyScalar(he).floor(),X=ot;if(Y!==0&&(H=Z),ye.bindFramebuffer(F.FRAMEBUFFER,H)&&ye.drawBuffers(v,H),ye.viewport(P),ye.scissor(U),ye.setScissorTest(X),V){let ge=Ue.get(v.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_CUBE_MAP_POSITIVE_X+D,ge.__webglTexture,Y)}else if(_e){let ge=D;for(let be=0;be<v.textures.length;be++){let Ie=Ue.get(v.textures[be]);F.framebufferTextureLayer(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0+be,Ie.__webglTexture,Y,ge)}}else if(v!==null&&Y!==0){let ge=Ue.get(v.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,ge.__webglTexture,Y)}q=-1};function xu(v){let D=Ue.get(v);return(D.__readFormat!==v.format||D.__readType!==v.type)&&(D.__readFormat=v.format,D.__readType=v.type,D.__formatReadable=Mt.textureFormatReadable(v.format),D.__typeReadable=Mt.textureTypeReadable(v.type)),D}this.readRenderTargetPixels=function(v,D,Y,H,V,_e,Ee,ge=0){if(!(v&&v.isWebGLRenderTarget)){ke("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let be=Ue.get(v).__webglFramebuffer;if(v.isWebGLCubeRenderTarget&&Ee!==void 0&&(be=be[Ee],Array.isArray(be)&&(be=be[0])),be){ye.bindFramebuffer(F.FRAMEBUFFER,be);try{let Ie=v.textures[ge],Ve=Ie.format,Ke=Ie.type;v.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+ge);let Re=xu(Ie);if(Re.__formatReadable===!1){ke("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Re.__typeReadable===!1){ke("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}D>=0&&D<=v.width-H&&Y>=0&&Y<=v.height-V&&F.readPixels(D,Y,H,V,ce.convert(Ve),ce.convert(Ke),_e)}finally{let Ie=se!==null?Ue.get(se).__webglFramebuffer:null;ye.bindFramebuffer(F.FRAMEBUFFER,Ie)}}},this.readRenderTargetPixelsAsync=async function(v,D,Y,H,V,_e,Ee,ge=0){if(!(v&&v.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let be=Ue.get(v).__webglFramebuffer;if(v.isWebGLCubeRenderTarget&&Ee!==void 0&&(be=be[Ee],Array.isArray(be)&&(be=be[0])),be)if(D>=0&&D<=v.width-H&&Y>=0&&Y<=v.height-V){ye.bindFramebuffer(F.FRAMEBUFFER,be);let Ie=v.textures[ge],Ve=Ie.format,Ke=Ie.type;v.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+ge);let Re=xu(Ie);if(Re.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Re.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let $e=F.createBuffer();F.bindBuffer(F.PIXEL_PACK_BUFFER,$e),F.bufferData(F.PIXEL_PACK_BUFFER,_e.byteLength,F.STREAM_READ),F.readPixels(D,Y,H,V,ce.convert(Ve),ce.convert(Ke),0),F.bindBuffer(F.PIXEL_PACK_BUFFER,null);let Rt=se!==null?Ue.get(se).__webglFramebuffer:null;ye.bindFramebuffer(F.FRAMEBUFFER,Rt);let dt=F.fenceSync(F.SYNC_GPU_COMMANDS_COMPLETE,0);return F.flush(),await Cf(F,dt,4),F.bindBuffer(F.PIXEL_PACK_BUFFER,$e),F.getBufferSubData(F.PIXEL_PACK_BUFFER,0,_e),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),F.deleteBuffer($e),F.deleteSync(dt),_e}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(v,D=null,Y=0){let H=Math.pow(2,-Y),V=Math.floor(v.image.width*H),_e=Math.floor(v.image.height*H),Ee=D!==null?D.x:0,ge=D!==null?D.y:0;Ge.setTexture2D(v,0),F.copyTexSubImage2D(F.TEXTURE_2D,Y,0,0,Ee,ge,V,_e),ye.unbindTexture()},this.copyTextureToTexture=function(v,D,Y=null,H=null,V=0,_e=0){let Ee,ge,be,Ie,Ve,Ke,Re,$e,Rt,dt=v.isCompressedTexture?v.mipmaps[_e]:v.image;if(Y!==null)Ee=Y.max.x-Y.min.x,ge=Y.max.y-Y.min.y,be=Y.isBox3?Y.max.z-Y.min.z:1,Ie=Y.min.x,Ve=Y.min.y,Ke=Y.isBox3?Y.min.z:0;else{let st=Math.pow(2,-V);Ee=Math.floor(dt.width*st),ge=Math.floor(dt.height*st),v.isDataArrayTexture?be=dt.depth:v.isData3DTexture?be=Math.floor(dt.depth*st):be=1,Ie=0,Ve=0,Ke=0}H!==null?(Re=H.x,$e=H.y,Rt=H.z):(Re=0,$e=0,Rt=0);let ft=ce.convert(D.format),Wt=ce.convert(D.type),Ce;D.isData3DTexture?(Ge.setTexture3D(D,0),Ce=F.TEXTURE_3D):D.isDataArrayTexture||D.isCompressedArrayTexture?(Ge.setTexture2DArray(D,0),Ce=F.TEXTURE_2D_ARRAY):(Ge.setTexture2D(D,0),Ce=F.TEXTURE_2D),ye.activeTexture(F.TEXTURE0),ye.pixelStorei(F.UNPACK_FLIP_Y_WEBGL,D.flipY),ye.pixelStorei(F.UNPACK_PREMULTIPLY_ALPHA_WEBGL,D.premultiplyAlpha),ye.pixelStorei(F.UNPACK_ALIGNMENT,D.unpackAlignment);let Jt=ye.getParameter(F.UNPACK_ROW_LENGTH),rt=ye.getParameter(F.UNPACK_IMAGE_HEIGHT),Qi=ye.getParameter(F.UNPACK_SKIP_PIXELS),Xt=ye.getParameter(F.UNPACK_SKIP_ROWS),Ca=ye.getParameter(F.UNPACK_SKIP_IMAGES);ye.pixelStorei(F.UNPACK_ROW_LENGTH,dt.width),ye.pixelStorei(F.UNPACK_IMAGE_HEIGHT,dt.height),ye.pixelStorei(F.UNPACK_SKIP_PIXELS,Ie),ye.pixelStorei(F.UNPACK_SKIP_ROWS,Ve),ye.pixelStorei(F.UNPACK_SKIP_IMAGES,Ke);let Ri=v.isDataArrayTexture||v.isData3DTexture,es=D.isDataArrayTexture||D.isData3DTexture;if(v.isDepthTexture){let st=Ue.get(v),Ht=Ue.get(D),Un=Ue.get(st.__renderTarget),wt=Ue.get(Ht.__renderTarget);ye.bindFramebuffer(F.READ_FRAMEBUFFER,Un.__webglFramebuffer),ye.bindFramebuffer(F.DRAW_FRAMEBUFFER,wt.__webglFramebuffer);for(let Ft=0;Ft<be;Ft++)Ri&&(F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Ue.get(v).__webglTexture,V,Ke+Ft),F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Ue.get(D).__webglTexture,_e,Rt+Ft)),F.blitFramebuffer(Ie,Ve,Ie+Ee,Ve+ge,Re,$e,Re+Ee,$e+ge,F.DEPTH_BUFFER_BIT,F.NEAREST);ye.bindFramebuffer(F.READ_FRAMEBUFFER,null),ye.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else if(V!==0||v.isRenderTargetTexture||Ue.has(v)){let st=Ue.get(v),Ht=Ue.get(D);ye.bindFramebuffer(F.READ_FRAMEBUFFER,L),ye.bindFramebuffer(F.DRAW_FRAMEBUFFER,J);for(let Un=0;Un<be;Un++)Ri?F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,st.__webglTexture,V,Ke+Un):F.framebufferTexture2D(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,st.__webglTexture,V),es?F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Ht.__webglTexture,_e,Rt+Un):F.framebufferTexture2D(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,Ht.__webglTexture,_e),V!==0?F.blitFramebuffer(Ie,Ve,Ie+Ee,Ve+ge,Re,$e,Re+Ee,$e+ge,F.COLOR_BUFFER_BIT,F.NEAREST):es?F.copyTexSubImage3D(Ce,_e,Re,$e,Rt+Un,Ie,Ve,Ee,ge):F.copyTexSubImage2D(Ce,_e,Re,$e,Ie,Ve,Ee,ge);ye.bindFramebuffer(F.READ_FRAMEBUFFER,null),ye.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else es?v.isDataTexture||v.isData3DTexture?F.texSubImage3D(Ce,_e,Re,$e,Rt,Ee,ge,be,ft,Wt,dt.data):D.isCompressedArrayTexture?F.compressedTexSubImage3D(Ce,_e,Re,$e,Rt,Ee,ge,be,ft,dt.data):F.texSubImage3D(Ce,_e,Re,$e,Rt,Ee,ge,be,ft,Wt,dt):v.isDataTexture?F.texSubImage2D(F.TEXTURE_2D,_e,Re,$e,Ee,ge,ft,Wt,dt.data):v.isCompressedTexture?F.compressedTexSubImage2D(F.TEXTURE_2D,_e,Re,$e,dt.width,dt.height,ft,dt.data):F.texSubImage2D(F.TEXTURE_2D,_e,Re,$e,Ee,ge,ft,Wt,dt);ye.pixelStorei(F.UNPACK_ROW_LENGTH,Jt),ye.pixelStorei(F.UNPACK_IMAGE_HEIGHT,rt),ye.pixelStorei(F.UNPACK_SKIP_PIXELS,Qi),ye.pixelStorei(F.UNPACK_SKIP_ROWS,Xt),ye.pixelStorei(F.UNPACK_SKIP_IMAGES,Ca),_e===0&&D.generateMipmaps===!0&&D.mipmapsAutoUpdate===!0&&F.generateMipmap(Ce),ye.unbindTexture()},this.initRenderTarget=function(v){Ue.get(v).__webglFramebuffer===void 0&&Ge.setupRenderTarget(v)},this.initTexture=function(v){v.isCubeTexture?Ge.setTextureCube(v,0):v.isData3DTexture?Ge.setTexture3D(v,0):v.isDataArrayTexture||v.isCompressedArrayTexture?Ge.setTexture2DArray(v,0):Ge.setTexture2D(v,0),ye.unbindTexture()},this.resetState=function(){$=0,K=0,se=null,ye.reset(),fe.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Sn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=je._getDrawingBufferColorSpace(e),t.unpackColorSpace=je._getUnpackColorSpace()}};var h={scene:null,camera:null,renderer:null,peds:[],vehicles:[],pickups:[],markers:[],blips:[],targets:[],projectiles:[],keys:{},pressed:{},axis:{x:0,y:0},touch:!1,mouse:{dx:0,dy:0,l:!1,r:!1,lp:!1,wheel:0},time:480,clock:0,night:0,wanted:0,crimePts:0,unseen:0,money:0,cutscene:!1,paused:!0,started:!1,rain:!1,cam:{yaw:0,pitch:-.15,idle:9,shake:0},save:{mission:0,pamphlets:[],done:!1},player:null,fx:{},sfx:{},ui:{}};var yt=null,Si,Fh,pa,Nl,ma,ar=!1,xd=null,Yn,Dl=!1;function _d(){if(yt)return;try{yt=new(window.AudioContext||window.webkitAudioContext)}catch{return}Si=yt.createGain(),Si.gain.value=.55,Si.connect(yt.destination),Fh=yt.createBuffer(1,yt.sampleRate*2,yt.sampleRate);let n=Fh.getChannelData(0);for(let e=0;e<n.length;e++)n[e]=Math.random()*2-1;pa=yt.createOscillator(),pa.type="sawtooth",ma=yt.createBiquadFilter(),ma.type="lowpass",ma.frequency.value=400,Nl=yt.createGain(),Nl.gain.value=0,pa.connect(ma).connect(Nl).connect(Si),pa.start(),Yn=yt.createGain(),Yn.gain.value=0,Yn.connect(Si)}function da(n){if(!n||!h.playerPos)return 1;let e=h.playerPos(),t=Math.hypot(n.x-e.x,n.z-e.z);return 1/(1+t/22*(t/22))}function Rn(n,e,t,i,s,r=0){if(!yt||e<.004)return;let a=yt.currentTime+r,o=yt.createBufferSource(),l=yt.createBiquadFilter(),c=yt.createGain();o.buffer=Fh,o.loop=!0,l.type=t,l.frequency.setValueAtTime(i,a),l.frequency.exponentialRampToValueAtTime(Math.max(20,s),a+n),c.gain.setValueAtTime(e,a),c.gain.exponentialRampToValueAtTime(.001,a+n),o.connect(l).connect(c).connect(Si),o.start(a,Math.random()),o.stop(a+n+.02)}function ut(n,e,t,i,s,r=0,a=Si){if(!yt||s<.004)return;let o=yt.currentTime+r,l=yt.createOscillator(),c=yt.createGain();l.type=n,l.frequency.setValueAtTime(e,o),t!==e&&l.frequency.exponentialRampToValueAtTime(Math.max(20,t),o+i),c.gain.setValueAtTime(1e-4,o),c.gain.exponentialRampToValueAtTime(s,o+.008),c.gain.exponentialRampToValueAtTime(.001,o+i),l.connect(c).connect(a),l.start(o),l.stop(o+i+.02)}var gs=146.83,yd=[1,9/8,5/4,45/32,3/2,27/16,15/8,2,9/4,5/2],Nh=4,Uh=0;function F_(){if(!yt||!ar)return;if(Uh%8===0&&(ut("sawtooth",gs/2,gs/2,2.4,.05,0,Yn),ut("sawtooth",gs*.75,gs*.75,2.2,.035,.3,Yn),ut("sawtooth",gs,gs,2,.03,.6,Yn)),Math.random()<.72){Nh=Math.max(0,Math.min(yd.length-1,Nh+Math.round(Math.random()*4-2)));let e=gs*2*yd[Nh];ut("triangle",e*1.03,e,.7,.16,0,Yn),ut("sine",e*2,e*2,.25,.04,0,Yn)}let n=Uh%8;(n===0||n===3||n===6)&&ut("sine",150,70,.22,.2,0,Yn),(n%2===1||n===4)&&ut("sine",420,380,.07,.1,0,Yn),Uh++}Object.assign(h.sfx,{init:_d,mute(){return Dl=!Dl,Si&&(Si.gain.value=Dl?0:.55),Dl},shot(n,e){let t=da(e);n==="rifle"?(Rn(.4,.75*t,"lowpass",2600,200),ut("square",120,40,.18,.4*t)):n==="tommy"?(Rn(.1,.5*t,"lowpass",3400,600),ut("square",190,70,.06,.25*t)):(Rn(.2,.6*t,"lowpass",3e3,350),ut("square",160,50,.1,.32*t))},punch(n,e){let t=da(n);Rn(.08,(e?.5:.35)*t,"lowpass",900,160),ut("sine",130,60,.08,.3*t)},swing(){Rn(.12,.12,"bandpass",500,1600)},boom(n){let e=Math.max(.15,da(n));Rn(1.3,.95*e,"lowpass",1100,40),ut("sine",95,24,1,.9*e)},crash(n,e){let t=da(n)*Math.min(1,e/16);Rn(.3,.7*t,"bandpass",1400,260),ut("square",90,50,.12,.3*t)},pickup(){ut("sine",660,660,.09,.2),ut("sine",990,990,.14,.2,.08)},cash(){ut("triangle",1320,1320,.06,.2),ut("triangle",1760,1760,.12,.2,.06)},click(){Rn(.03,.25,"highpass",2500,2500)},reload(){Rn(.04,.3,"highpass",1800,1800),Rn(.05,.3,"highpass",2400,2400,.5)},door(){Rn(.09,.3,"lowpass",500,120)},horn(n,e){let t=da(n)*.3;e?(ut("sine",1500,1500,.12,t),ut("sine",1500,1500,.12,t,.18)):(ut("sawtooth",330,330,.4,t),ut("sawtooth",415,415,.4,t*.8))},bell(){ut("sine",1560,1560,.3,.07),ut("sine",2340,2340,.2,.03)},alarm(){ut("square",620,620,.12,.1),ut("square",830,830,.16,.1,.14)},pass(){[1,5/4,3/2,2].forEach((n,e)=>{ut("triangle",294*n,294*n,.5,.22,e*.16),ut("sine",588*n,588*n,.3,.07,e*.16)})},fail(){[1,.89,.75,.667].forEach((n,e)=>ut("sawtooth",220*n,220*n,.42,.09,e*.2))},engine(n,e,t){if(!yt)return;let i=yt.currentTime;Nl.gain.setTargetAtTime(e&&!t?.035+Math.min(.05,n*.003):0,i,.1),pa.frequency.setTargetAtTime(42+n*4.6,i,.08),ma.frequency.setTargetAtTime(260+n*26,i,.1),e&&t&&n>1&&Math.random()<n*.012&&Rn(.04,.16,"bandpass",900,700),!e&&ar&&h.sfx.radio()},radio(){_d(),yt&&(ar=!ar,Yn.gain.setTargetAtTime(ar?.8:0,yt.currentTime,.2),clearInterval(xd),ar&&(xd=setInterval(F_,260),h.ui.toast("\u266A All India Radio \u2014 Raag Yaman")))}});var Oh=Math.PI*2,Qe=(n,e,t)=>n<e?e:n>t?t:n,Ol=(n,e,t)=>n+(e-n)*t,we=(n=1,e)=>e===void 0?Math.random()*n:n+Math.random()*(e-n),nt=n=>n[Math.floor(Math.random()*n.length)],it=(n,e)=>Math.hypot(n.x-e.x,n.z-e.z);function Bl(n){return function(){n|=0,n=n+1831565813|0;let e=Math.imul(n^n>>>15,1|n);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function Bh(n,e){let t=(e-n)%Oh;return t>Math.PI&&(t-=Oh),t<-Math.PI&&(t+=Oh),t}var ri=(n,e,t)=>n+Qe(Bh(n,e),-t,t),vd=new Map;function In(n){let e=vd.get(n);return e||(e=new En({color:n}),vd.set(n,e)),e}var Vi=new z,Cn=new ze,Ul=new ze,Md=new ct,bd=new He,Sd=new wn,O_=new z,B_=new z,z_=new Hn,Fl=new rn(1,1,1).toNonIndexed(),zl={cyl:new Tn(1,1,1,10).toNonIndexed(),sph:new os(1,10,7).toNonIndexed(),cone4:new js(1,1,4).toNonIndexed(),cone8:new js(1,1,8).toNonIndexed()},on=class{constructor(){this.p=[],this.n=[],this.u=[],this.c=[]}add(e,t,i){let s=e.attributes.position,r=e.attributes.normal,a=e.attributes.uv;bd.getNormalMatrix(t),Cn.set(i);for(let o=0;o<s.count;o++)Vi.fromBufferAttribute(s,o).applyMatrix4(t),this.p.push(Vi.x,Vi.y,Vi.z),Vi.fromBufferAttribute(r,o).applyMatrix3(bd).normalize(),this.n.push(Vi.x,Vi.y,Vi.z),this.u.push(a?a.getX(o):0,a?a.getY(o):0),this.c.push(Cn.r,Cn.g,Cn.b);return this}shape(e,t,i,s,r,a=0,o=1,l=1,c=1,u=0,d=0){return Sd.setFromEuler(z_.set(u,a,d,"YXZ")),Md.compose(O_.set(t,i,s),Sd,B_.set(o,l,c)),this.add(e,Md,r)}box(e,t,i,s,r,a,o,l=0,c=0,u=0){return this.shape(Fl,e,t,i,o,l,s,r,a,c,u)}quad(e,t,i,s,r,a,o=.1){Cn.set(a);let l=[e,t,e,s,i,s,e,t,i,s,i,t];for(let c=0;c<12;c+=2)this.p.push(l[c],r,l[c+1]),this.n.push(0,1,0),this.u.push(l[c]*o,l[c+1]*o),this.c.push(Cn.r,Cn.g,Cn.b);return this}building(e,t,i,s,r,a,o,l,c=3.2,u=3.4){let d=Fl.attributes.position,f=Fl.attributes.normal,p=Fl.attributes.uv;Cn.set(o),Ul.set(l);let x=Math.max(1,Math.round(i/c))/2,M=Math.max(1,Math.round(s/c))/2,g=Math.max(1,Math.round(r/u))/2;for(let m=0;m<36;m++){let b=m/6|0;this.p.push(e+d.getX(m)*i,a+(d.getY(m)+.5)*r,t+d.getZ(m)*s),this.n.push(f.getX(m),f.getY(m),f.getZ(m)),b===2||b===3?(this.u.push(.2656,.953),this.c.push(Ul.r,Ul.g,Ul.b)):(this.u.push(p.getX(m)*(b<2?M:x),p.getY(m)*g),this.c.push(Cn.r,Cn.g,Cn.b))}return this}geometry(){let e=new zt;return e.setAttribute("position",new pt(this.p,3)),e.setAttribute("normal",new pt(this.n,3)),e.setAttribute("uv",new pt(this.u,2)),e.setAttribute("color",new pt(this.c,3)),e}mesh(e,t=!0){let i=new mt(this.geometry(),e);return i.castShadow=t,i.receiveShadow=!0,i}};var Je=12,gt=72,Tt=432,De=n=>-Tt+n*gt,Se=De,zh=[De(4),De(6),De(8)],tt=(n,e,t=-1)=>({x:De(n)+36,z:Se(e)+8.2*t}),Et=(n,e)=>({x:De(n)+36,z:Se(e)});var kh={docks:"Bunder Docks",village:"Machhimar Wada",parade:"Queen's Parade",railway:"Suryapur Junction",cantt:"Cantonment",farm:"Khet Outskirts",mills:"Mill Lands",fort:"Fort",civil:"Civil Lines",bazaar:"Purana Bazaar",chawl:"Girangaon",sea:"Arabian Sea"},k_={docks:"#a9a08f",village:"#bfae84",parade:"#d9c7b8",railway:"#9c9486",cantt:"#b3b38c",farm:"#a8b878",mills:"#b08a78",fort:"#c9b78f",civil:"#b7c79a",bazaar:"#d6b98a",chawl:"#c4a98c"};function kl(n,e){return e>=10?n<=1?"village":n>=10?"parade":"docks":e<=1?n>=3&&n<=8?"railway":n>=9?"cantt":"farm":n<=2?e<=3?"farm":"mills":n>=8?e>=8?"fort":"civil":e>=6?"bazaar":"chawl"}function Wi(n,e){return e>452?"sea":kl(Qe(Math.floor((n+Tt)/gt),0,Je-1),Qe(Math.floor((e+Tt)/gt),0,Je-1))}var oi=16,Hl=new Map,Hh=(n,e)=>(n+512)*1024+(e+512);function ai(n,e,t,i,s=10){let r={x0:n,z0:e,x1:t,z1:i,h:s};for(let a=Math.floor(n/oi);a<=Math.floor(t/oi);a++)for(let o=Math.floor(e/oi);o<=Math.floor(i/oi);o++){let l=Hh(a,o),c=Hl.get(l);c||Hl.set(l,c=[]),c.push(r)}}function Ti(n,e){let t=!1,i=Math.floor((n.x-e)/oi),s=Math.floor((n.x+e)/oi),r=Math.floor((n.z-e)/oi),a=Math.floor((n.z+e)/oi);for(let o=i;o<=s;o++)for(let l=r;l<=a;l++){let c=Hl.get(Hh(o,l));if(c)for(let u of c){let d=Qe(n.x,u.x0,u.x1),f=Qe(n.z,u.z0,u.z1),p=n.x-d,x=n.z-f,M=p*p+x*x;if(!(M>=e*e))if(t=!0,M>1e-8){let g=Math.sqrt(M),m=(e-g)/g;n.x+=p*m,n.z+=x*m}else{let g=n.x-u.x0,m=u.x1-n.x,b=n.z-u.z0,C=u.z1-n.z,w=Math.min(g,m,b,C);w===g?n.x=u.x0-e:w===m?n.x=u.x1+e:w===b?n.z=u.z0-e:n.z=u.z1+e}}}return t}function lr(n,e){let t=Hl.get(Hh(Math.floor(n/oi),Math.floor(e/oi)));if(!t)return 0;let i=0;for(let s of t)n>=s.x0&&n<=s.x1&&e>=s.z0&&e<=s.z1&&s.h>i&&(i=s.h);return i}var cr=(n,e)=>lr(n,e)>0;function dn(n,e,t,i){let s=Math.hypot(t-n,i-e),r=Math.ceil(s/2);for(let a=1;a<r;a++){let o=a/r;if(lr(n+(t-n)*o,e+(i-e)*o)>1.6)return!1}return!0}function wd(n,e,t){for(let i=.5;i<t;i+=.75){let s=n.y+e.y*i;if(s<0||lr(n.x+e.x*i,n.z+e.z*i)>s)return i}return t}function _s(n,e=.5){if(n.x=Qe(n.x,-468,468),n.z<-468&&(n.z=-468),n.z>451-e){let t=null;for(let i of zh)Math.abs(n.x-i)<7&&(t=i);t===null?n.z=451-e:(n.z=Math.min(n.z,519-e),n.z>452&&(n.x=Qe(n.x,t-7+e,t+7-e)))}}function hr(n,e){if(e>438||Math.abs(n)>438||e<-438)return .02;let t=Math.abs(n-De(Math.round((n+Tt)/gt))),i=Math.abs(e-Se(Math.round((e+Tt)/gt)));return t<6||i<6?.02:.1}function Vl(n,e,t,i){let s=Qe(Math.round((n+Tt)/gt),0,Je),r=Qe(Math.round((e+Tt)/gt),0,Je),a=Qe(Math.round((t+Tt)/gt),0,Je),o=Qe(Math.round((i+Tt)/gt),0,Je),l=De(s),c=Se(r);if(Math.hypot(n-l,e-c)<9){let p=a-s,x=o-r;return!p&&!x?{x:t,z:i}:Math.abs(p)>=Math.abs(x)?{x:De(s+Math.sign(p)),z:c}:{x:l,z:Se(r+Math.sign(x))}}let u=Math.abs(n-l),d=Math.abs(e-c);if(u>7&&d>7)return u<d?{x:l,z:e}:{x:n,z:c};if(u<=d){let p=Qe(r+Math.sign(e-c),0,Je);return{x:l,z:Se(Math.abs(o-r)<=Math.abs(o-p)?r:p)}}let f=Qe(s+Math.sign(n-l),0,Je);return{x:De(Math.abs(a-s)<=Math.abs(a-f)?s:f),z:c}}function Gl(n,e,t){let i=document.createElement("canvas");i.width=n,i.height=e,t(i.getContext("2d"),n,e);let s=new rs(i);return s.wrapS=s.wrapT=Vs,s.colorSpace=$t,s.anisotropy=4,s}function Td(n,e,t,i,s,r){for(let a=0;a<i;a++){let o=r()<.5?0:255;n.fillStyle=`rgba(${o},${o},${o},${s*r()})`,n.fillRect(r()*e,r()*t,1+r()*3,1+r()*3)}}var H_={bazaar(n,e,t,i,s){let r=e+42,a=t+30,o=44,l=64;if(i){s&&(n.fillStyle="#ffc56a",n.fillRect(r+3,a+3,o-6,l-6));return}n.fillStyle="#5b3d24",n.fillRect(r-4,a-4,o+8,l+8),n.fillStyle="#3d6657",n.fillRect(r,a,o/2-1,l),n.fillRect(r+o/2+1,a,o/2-1,l),n.fillStyle="rgba(0,0,0,.22)";for(let c=a+5;c<a+l;c+=7)n.fillRect(r,c,o,2);n.fillStyle="#d8d0c0",n.fillRect(r-10,a+l+4,o+20,6),n.fillStyle="rgba(0,0,0,.10)",n.fillRect(e,t,128,3)},colonial(n,e,t,i,s){let r=e+64,a=t+52,o=46,l=56,c=u=>{n.beginPath(),n.arc(r,a,o/2-u,Math.PI,0),n.rect(r-o/2+u,a,o-u*2,l-u),n.fill()};if(i){s&&(n.fillStyle="#ffd590",c(5));return}n.fillStyle="#ffffff",c(-5),n.fillStyle="#2b3a45",c(0),n.fillStyle="#ffffff",n.fillRect(r-1.5,a-o/2,3,l+o/2),n.fillRect(r-o/2,a+20,o,3),n.fillStyle="rgba(0,0,0,.14)",n.fillRect(e,t,128,5),n.fillStyle="rgba(255,255,255,.5)",n.fillRect(e,t+5,128,2)},brick(n,e,t,i,s){let r=e+64,a=t+56,o=34,l=46,c=()=>{n.beginPath(),n.arc(r,a,o/2,Math.PI,0),n.rect(r-o/2,a,o,l),n.fill()};if(i){s&&(n.fillStyle="#ffb04a",c());return}n.fillStyle="#1e2226",c(),n.fillStyle="#c9c4ba";for(let u=r-o/2+10;u<r+o/2;u+=11)n.fillRect(u,a-8,2,l+8);n.fillRect(r-o/2,a+18,o,2)},godown(n,e,t,i,s){if(i){s&&t===0&&(n.fillStyle="#ffb04a",n.fillRect(e+48,t+40,32,22));return}t===0&&(n.fillStyle="#23262a",n.fillRect(e+46,t+38,36,26),n.fillStyle="#8b8478",n.fillRect(e+63,t+38,2,26))},deco(n,e,t,i,s){let r=e+20,a=t+36,o=88,l=46;if(i){s&&(n.fillStyle="#ffdc9a",n.fillRect(r+3,a+3,o-6,l-6));return}n.fillStyle="#28343c",n.beginPath(),n.roundRect(r,a,o,l,10),n.fill(),n.fillStyle="#e8e2d4";for(let c=r+22;c<r+o-4;c+=22)n.fillRect(c,a,3,l);n.fillStyle="rgba(0,0,0,.13)",n.fillRect(e,t+96,128,4),n.fillRect(e,t+104,128,4),n.fillRect(e,t+112,128,4)},chawl(n,e,t,i,s){if(i){s&&(n.fillStyle="#ffbf66",n.fillRect(e+74,t+38,26,30));return}n.fillStyle="#4a3220",n.fillRect(e+22,t+34,28,66),n.fillStyle="#2d3b40",n.fillRect(e+72,t+36,30,34),n.fillStyle="#6a4a30",n.fillRect(e+86,t+36,2,34),n.fillStyle="#5a4634",n.fillRect(e,t+98,128,4),n.fillRect(e,t+124,128,4);for(let r=e+4;r<e+128;r+=10)n.fillRect(r,t+100,3,26);n.fillStyle="rgba(0,0,0,.18)",n.fillRect(e,t,128,4)}};function G_(n,e){let t=(i,s)=>{let r=Bl(e);if(i.fillStyle=s?"#000":"#f1ede4",i.fillRect(0,0,256,256),!s){if(Td(i,256,256,700,.07,r),n==="brick"){i.fillStyle="rgba(0,0,0,.20)";for(let a=0;a<256;a+=8){i.fillRect(0,a,256,1);for(let o=a/8%2?8:0;o<256;o+=16)i.fillRect(o,a,1,8)}}if(n==="godown"){i.fillStyle="rgba(0,0,0,.10)";for(let a=0;a<256;a+=8)i.fillRect(a,0,3,256)}}for(let a=0;a<2;a++)for(let o=0;o<2;o++)H_[n](i,o*128,a*128,s,r()<.42)};return new En({map:Gl(256,256,i=>t(i,!1)),emissiveMap:Gl(256,256,i=>t(i,!0)),emissive:16777215,emissiveIntensity:0,vertexColors:!0})}function or(n,e,t,i,s){let r=Bl(e);return new En({map:Gl(256,256,(a,o,l)=>{a.fillStyle=n,a.fillRect(0,0,o,l),Td(a,o,l,2600,t,r),s&&s(a,r)}),vertexColors:!0,polygonOffset:i!==0,polygonOffsetFactor:i,polygonOffsetUnits:i*2})}function V_(n,e,t){return Gl(512,96,i=>{i.fillStyle=e,i.fillRect(0,0,512,96),i.strokeStyle=t,i.lineWidth=5,i.strokeRect(7,7,498,82),i.fillStyle=t,i.textAlign="center",i.textBaseline="middle";let s=46;do i.font=`bold ${s}px Georgia, "Noto Serif Devanagari", serif`,s-=2;while(i.measureText(n).width>470&&s>14);i.fillText(n,256,50)})}var xs=null,wi={fac:[],bulbs:null,water:null};function Ed(n){let e=Bl(1940),t=(E,P)=>E+e()*(P-E),i=E=>E[Math.floor(e()*E.length)],s={},r={};for(let[E,P]of["bazaar","colonial","brick","godown","deco","chawl"].entries())s[P]=new on,r[P]=G_(P,11+E),wi.fac.push(r[P]);let a=new on,o=new on,l=new on,c=new on,u=new on,d=new on,{cyl:f,sph:p,cone4:x,cone8:M}=zl,g=(E,P,U,X,W,Q,oe,Te,he=0)=>{s[E].building(P,U,X,W,Q,he,oe,Te),ai(P-X/2,U-W/2,P+X/2,U+W/2,he+Q)},m=["#4f7a3a","#5d8a42","#46703a","#6a8f45"],b=(E,P,U=1,X=!1)=>{a.shape(f,E,1.6*U,P,"#5b4636",0,.28*U,3.2*U,.28*U),a.shape(p,E,4.5*U,P,i(m),e()*6,2.5*U,2*U,2.5*U),a.shape(p,E+1.1*U,3.9*U,P+.6*U,i(m),0,1.6*U,1.3*U,1.6*U),X&&ai(E-.4,P-.4,E+.4,P+.4,4)},C=(E,P)=>{let U=t(6.5,9);a.shape(f,E,U/2,P,"#7a6548",0,.2,U,.2);for(let X=0;X<6;X++){let W=X*1.047+e();a.box(E+Math.sin(W)*1.5,U-.25,P+Math.cos(W)*1.5,.7,.08,3.2,"#4c7d3c",W,.35)}},w=(E,P,U=1)=>{a.box(E,1.3*U,P,5*U,2.6*U,4*U,"#b99a72",0),a.shape(x,E,3.5*U,P,"#8a744a",Math.PI/4,4.4*U,1.9*U,3.8*U),ai(E-2.5*U,P-2*U,E+2.5*U,P+2*U,3)},R=(E,P,U=3,X=!0)=>{for(let W=0;W<U;W++)a.box(E+t(-1.2,1.2),.6+(W>1?1.2:0),P+t(-1.2,1.2),1.2,1.2,1.2,i(["#8a6a42","#9b7a4e","#7a5c38"]),e());X&&ai(E-1.9,P-1.9,E+1.9,P+1.9,2.4)},A=["#b33a2e","#2f6d8c","#d59a2a","#3f7a4b","#8c3d6b","#e5dcc3"],_=(E,P,U)=>{a.box(E,2.7,P,4.2,.1,1.7,i(A),U,0,0),a.box(E,.55,P,3.6,1.1,.9,"#7b5a3a",U);for(let X=-1;X<=1;X++)a.shape(p,E+(U?0:X*1.1),1.25,P+(U?X*1.1:0),i(["#d98b1f","#c33b2b","#6f9a3a","#e3c64a"]),0,.32,.22,.32)},S=[],B=(E,P,U,X,W,Q=9,oe="#1f3b57",Te="#f1e3b5")=>S.push({text:E,x:P,y:U,z:X,ry:W,w:Q,bg:oe,fg:Te}),N=["#e3c08a","#d9a377","#e8d7b4","#c9d3c0","#e2b5a0","#d6c7e0","#f0e2c8","#bcd0d6","#e6cf7a"],O=["RAMLAL & SONS \xB7 \u0930\u093E\u092E\u0932\u093E\u0932 \u090F\u0902\u0921 \u0938\u0902\u0938","IRANI CHAI \xB7 \u0908\u0930\u093E\u0928\u0940 \u091A\u093E\u092F","REGAL TALKIES","KHADI BHANDAR \xB7 \u0916\u093E\u0926\u0940 \u092D\u0902\u0921\u093E\u0930","EMPIRE TAILORS","HAKIM DAWAKHANA \xB7 \u0926\u0935\u093E\u0916\u093E\u0928\u093E","LAHORI PAAN BHANDAR","SWADESHI STORES \xB7 \u0938\u094D\u0935\u0926\u0947\u0936\u0940","DILKHUSH SWEETS \xB7 \u092E\u093F\u0920\u093E\u0908","ROYAL HAIR CUTTING SALOON","SURYA CLOTH STORES","GRAMOPHONE HOUSE","KITAB GHAR \xB7 \u0915\u093F\u0924\u093E\u092C \u0918\u0930","BHARAT WATCH Co."],k=["#1f3b57","#6b1f1f","#1f4d3a","#3a2a55","#5a3a1a","#f1e3b5"],Z=0;function L(E,P){let U=De(E)+8,X=Se(P)+8,W=56,Q=U+28,oe=X+28,Te=kl(E,P);c.quad(U-2,X-2,U+W+2,X+W+2,.07,"#ffffff",.25);let he=(le,Ae)=>le.quad(U+1,X+1,U+W-1,X+W-1,.11,Ae,.12);if(Te==="bazaar"){if(E===5&&P===7){he(u,"#e2cfa6"),a.shape(f,Q,.4,oe,"#b9b2a2",0,4,.8,4),a.shape(f,Q,1.6,oe,"#a9a292",0,.6,2.4,.6),a.shape(p,Q,2.9,oe,"#c9c2b2",0,1.3,.5,1.3),ai(Q-3.5,oe-3.5,Q+3.5,oe+3.5,1);for(let me=0;me<10;me++){let Oe=me*.628;_(Q+Math.sin(Oe)*20,oe+Math.cos(Oe)*20,me%2?0:1.57)}b(U+6,X+6,1.2,!0),b(U+50,X+50,1.2,!0);return}let le=52/3;for(let me=0;me<3;me++)for(let Oe=0;Oe<3;Oe++)me===1&&Oe===1||g("bazaar",U+2+le*(me+.5),X+2+le*(Oe+.5),le,le,(2+Math.floor(e()*3))*3.4,i(N),i(["#8a6f5a","#9a8672","#7d6a5c"]));for(let me=0;me<3;me++){let Oe=10+me*18;e()<.8&&_(U+Oe,X+1.1,0),e()<.8&&_(U+Oe,X+W-1.1,0),e()<.8&&_(U+1.1,X+Oe,1.5708),e()<.8&&_(U+W-1.1,X+Oe,1.5708)}let Ae=E===6&&P===8;B(Ae?"NAVJEEVAN PRESS \xB7 \u0928\u0935\u091C\u0940\u0935\u0928 \u092A\u094D\u0930\u0947\u0938":O[Z++%O.length],Q,4.1,X+54.1,0,11,Ae?"#f1e3b5":k[Z%6],Ae||Z%6===5?"#6b1f1f":"#f1e3b5"),B(O[Z++%O.length],Q,4.1,X+1.9,Math.PI,11,k[Z%6],Z%6===5?"#1f3b57":"#f1e3b5")}else if(Te==="chawl"){let le=i(["#d8c3a0","#cdb18f","#d9cdb5","#c7b7a0"]);g("chawl",Q,X+12,52,20,(3+Math.floor(e()*2))*3.4,le,"#7c5e4a"),g("chawl",Q,X+44,52,20,(3+Math.floor(e()*2))*3.4,le,"#7c5e4a"),he(u,"#d9c8a6");for(let Ae=0;Ae<4;Ae++)a.box(U+8+Ae*13,2.2,oe,.06,.9,9,i(["#c9402f","#e8e2d0","#3f6a9a","#e0b23a"]))}else if(Te==="mills"){he(u,"#c2ab8c"),g("brick",Q,oe+6,50,36,12,"#b0624a","#5c4c46");for(let le=0;le<5;le++)a.box(U+8+le*10,12.9,oe+6,8,1.8,36,"#6b5a52",0,0,.5);a.shape(f,U+8,18,X+7,"#8f4f3c",0,1.8,36,1.8),a.shape(f,U+8,36.4,X+7,"#3a302c",0,2,.8,2),ai(U+6.2,X+5.2,U+9.8,X+8.8,36),g("brick",U+40,X+8,22,10,7,"#b86d52","#5c4c46"),E===1&&P===6&&B("BHATIA COTTON MILLS No. 3",Q,5,X+52.1,0,14,"#2a2420","#e8d9a8")}else if(Te==="docks")he(u,"#b9ad98"),g("godown",Q,X+14,52,22,9,i(["#b9b2a5","#a9a091","#c2b8a2"]),"#6d5a4b"),g("godown",Q,X+42,52,22,9,i(["#b9b2a5","#a9a091","#c2b8a2"]),"#6d5a4b"),a.box(Q,9.7,X+14,53,1.4,12,"#75604f"),a.box(Q,9.7,X+42,53,1.4,12,"#75604f"),B(`GODOWN No. ${E+(P-10)*8}`,Q,5.5,X+53.1,0,9,"#2a2420","#d8cfb8");else if(Te==="civil"){he(d,"#ffffff");let le=(Ae,me,Oe,ot)=>{g("colonial",Q,oe,Ae,me,Oe,ot,"#b5523a"),a.shape(x,Q,Oe+2,oe,"#a84f38",Math.PI/4,(Ae+2.5)/1.414,4,(me+2.5)/1.414);for(let qe=-1;qe<=1;qe+=2)a.shape(f,Q+qe*3,1.8,oe+me/2+2.2,"#f4f0e6",0,.3,3.6,.3);a.box(Q,3.75,oe+me/2+1.4,9,.3,3.2,"#f4f0e6")};if(E===9&&P===4){d.quad(Q-2,oe-11,Q+2,oe+11,.13,"#d9c79a",.12),g("colonial",U+10,X+8,16,9,5,"#f2ede0","#b5523a");for(let Ae=0;Ae<5;Ae++)b(U+5+Ae*11.5,X+52,1.1,!0)}else if(E===10&&P===6){le(36,24,11,"#f0d9a0");for(let[Ae,me]of[[5,5],[51,5],[5,51],[51,51]])C(U+Ae,X+me)}else if(E===8&&P===3)le(44,24,11,"#f4f1ea"),B("KING EDWARD HOSPITAL",Q,6,oe+12.1,0,14,"#f4f1ea","#8c1c1c");else{le(t(22,28),t(16,20),7.5,i(["#f2ede0","#efe2c6","#e9e4d6"]));for(let[Ae,me]of[[6,6],[50,6],[6,50],[50,50]])b(U+Ae,X+me,t(.9,1.3),!0)}}else if(Te==="fort"){let le=i(["#e0cfa8","#d8c8a8","#cfc0a0"]);if(E===9&&P===8){g("colonial",Q,oe+6,42,30,14,le,"#8a7a66"),g("colonial",Q,X+9,9,9,40,le,"#8a7a66"),a.shape(x,Q,43.5,X+9,"#6a5a4a",Math.PI/4,7.2,7,7.2);for(let[Ae,me,Oe]of[[0,4.6,0],[0,-4.6,0],[4.6,0,1.57],[-4.6,0,1.57]])a.shape(f,Q+Ae,34,X+9+me,"#f6f2e4",Oe,2.6,.2,2.6,1.5708)}else{let Ae=t(15,20);g("colonial",Q,oe,46,46,Ae,E===8&&P===8?"#bcc3c8":le,"#8a7a66");for(let[me,Oe]of[[5,5],[51,5],[5,51],[51,51]])a.shape(f,U+me,Ae+1.5,X+Oe,le,0,3,3,3),a.shape(p,U+me,Ae+3,X+Oe,"#7d8c8a",0,3,2.6,3);E===8&&P===8&&B("SURYAPUR POLICE HEADQUARTERS",Q,6,X+51.1,0,16,"#1c2740","#f1e3b5"),E===11&&P===9&&B("H.M. CENTRAL JAIL",Q,6,X+51.1,0,12,"#2a2420","#d8cfb8")}}else if(Te==="railway")if(he(u,"#a79c8a"),P===0)if(E>=4&&E<=7){g("colonial",Q,X+44,52,16,10,"#dccba4","#8b3f2f"),a.box(Q,5.2,X+31,54,.3,9,"#7c4a36");for(let le=0;le<6;le++)a.shape(f,U+4+le*9.6,2.6,X+27.5,"#3c4a44",0,.16,5.2,.16);if(a.box(Q,.35,X+30,56,.7,10,"#b3aa98"),E===5&&B("SURYAPUR JUNCTION \xB7 \u0938\u0942\u0930\u094D\u092F\u092A\u0941\u0930 \u091C\u0902.",Q,7.5,X+52.1,0,18,"#f1e3b5","#2a2420"),E<7)for(let le of[X+12,X+19])a.box(Q,2.3,le,46,3,3.1,le<X+15?"#6b2a24":"#3d4f3a"),a.box(Q,3.95,le,46,.3,2.7,"#2a2624"),ai(Q-23,le-1.6,Q+23,le+1.6,4);else a.shape(f,Q-4,2.6,X+12,"#1c1c1e",0,1.5,14,1.5,0,1.5708),a.box(Q+7,2.8,X+12,6,4,3.2,"#1c1c1e"),a.shape(f,Q-9,5,X+12,"#1c1c1e",0,.5,2.4,.5),ai(Q-12,X+10.3,Q+10.5,X+13.7,4.5)}else g("godown",Q,X+44,40,14,7,"#a9a091","#6d5a4b"),a.shape(f,U+10,5,X+30,"#5a5148",0,.3,10,.3),a.shape(f,U+10,9,X+30,"#4a3a32",0,2.6,3.4,2.6),ai(U+8,X+28,U+12,X+32,10);else g("godown",U+14,oe,22,48,8,"#a9a091","#6d5a4b"),R(U+34,X+12,4),R(U+48,X+46,4);else if(Te==="cantt"){he(u,"#c9bd98");for(let le=0;le<3;le++)g("colonial",Q,X+9+le*19,50,9,5,"#d8d0b8","#7b5a45");a.shape(f,U+4,5,X+52,"#e8e8e0",0,.08,10,.08)}else if(Te==="farm"){let le=["#8fae5a","#b7b25a","#a3c06a","#c9b56a","#7fa050"];for(let Ae=0;Ae<2;Ae++)for(let me=0;me<2;me++)d.quad(U+2+Ae*27,X+2+me*27,U+27+Ae*27,X+27+me*27,.11,i(le),.12);e()<.7&&w(U+t(10,46),X+t(10,46));for(let Ae=0;Ae<3;Ae++)b(U+t(4,52),X+t(4,52),t(.9,1.5),!0)}else if(Te==="village"){he(u,"#d6c49c");for(let le=0;le<3;le++)for(let Ae=0;Ae<3;Ae++)e()<.6&&w(U+10+le*18,X+10+Ae*18,.9);C(U+3,X+3),C(U+53,X+30)}else if(Te==="parade"){he(u,"#d9cdb5");let le=["#f2d9c0","#cfe0d8","#f0e3b0","#e6c8c8","#d4dcec"];g("deco",U+15,oe,24,48,t(16,24),i(le),"#d8d4c8"),g("deco",U+42,oe,22,44,t(14,22),i(le),"#d8d4c8");for(let Ae=0;Ae<4;Ae++)C(U+4+Ae*16,X+W+.8)}}for(let E=0;E<Je;E++)for(let P=0;P<Je;P++)L(E,P);for(let E=0;E<=Je;E++)l.quad(De(E)-6,-438,De(E)+6,438,.02,"#ffffff",.08),l.quad(-438,Se(E)-6,438,Se(E)+6,.02,"#ffffff",.08);c.quad(-470,438,470,452,.05,"#d9d2c2",.25),a.box(0,-.35,452.3,940,.9,.6,"#8f8676");for(let E of zh){a.box(E,-.2,486,14,.6,68,"#8a6f4e");for(let P=458;P<520;P+=10)for(let U of[-1,1])a.shape(f,E+U*6.6,-.6,P,"#4a3a2a",0,.3,2.6,.3);for(let P=456;P<520;P+=21)R(E-4.5,P,3,!1)}for(let E of[Se(0)+20,Se(0)+27])for(let P of[-.75,.75])a.box(De(6),.08,E+P,560,.12,.14,"#3a3530");for(let E=De(2)+10;E<De(10);E+=2.4)a.box(E,.04,Se(0)+20,.5,.06,2.6,"#5a4634"),a.box(E,.04,Se(0)+27,.5,.06,2.6,"#5a4634");let J=(E,P,U)=>{a.box(E,2.2,P,12,6.5,62,U),a.box(E,.2,P,12.2,1.6,62.2,"#7a2a22"),a.box(E,7.6,P-4,9,4.4,22,"#efe9da"),a.box(E,10.4,P+2,7,1.4,8,"#efe9da"),a.shape(f,E,12.5,P-6,"#d9a441",0,1.6,6.5,1.6),a.shape(f,E,16.2,P-6,"#1c1c1e",0,1.65,1.2,1.65);for(let X of[-24,22])a.shape(f,E,12,P+X,"#5a4634",0,.18,14,.18)};J(De(6)+14,492,"#22262b"),J(De(8)-14,496,"#2b2a33"),J(De(4)+14,500,"#30322b");for(let E=0;E<7;E++){let P=-440+E*21,U=462+E%3*9;a.box(P,-.1,U,2,1,7,i(["#6b4a2e","#2f6d8c","#8c3d2e"]),.3*E),a.shape(f,P,2.6,U,"#5a4634",0,.08,5,.08),a.shape(x,P+.1,3,U+.6,"#e8e0cc",.3*E,.1,4,2.2)}{let E=De(10),P=445;for(let U of[-1,1])a.box(E+U*7,8,P,5,16,5,"#d9c28f"),ai(E+U*7-2.5,P-2.5,E+U*7+2.5,P+2.5,16),a.shape(p,E+U*7,22,P,"#c9b27f",0,2,1.6,2);a.box(E,18.5,P,19,5,5,"#d9c28f"),a.shape(p,E,21.6,P,"#c9b27f",0,4,3.2,3)}for(let E=0;E<=Je;E++)for(let P=0;P<=Je;P++){let U=De(E)+6.5,X=Se(P)+6.5;a.shape(f,U,2.6,X,"#2f3a36",0,.09,5.2,.09),a.box(U-.5,5.15,X,1.1,.08,.08,"#2f3a36"),o.shape(p,U-1,5,X,"#ffffff",0,.27,.27,.27)}for(let E=0;E<Je;E++)for(let P=0;P<Je;P++){let U=kl(E,P);if(U!=="civil"&&U!=="chawl"&&U!=="fort"&&U!=="cantt")continue;let X=De(E)+8,W=Se(P)+8;for(let Q of[16,40])e()<.75&&b(X+Q,W-.8,t(.8,1.1)),e()<.75&&b(X-.8,W+Q,t(.8,1.1))}for(let E=0;E<60;E++){let P=e()*6.283,U=t(480,640),X=Math.sin(P)*U,W=Math.cos(P)*U;W<430&&(Math.abs(X)>474||W<-474)&&b(X,W,t(1.2,2.2))}for(let E=0;E<26;E++){let P=-1.9+E*.146+Math.PI,U=t(820,1100),X=t(120,260);a.shape(M,Math.sin(P)*U,X*.2,Math.cos(P)*U,i(["#7d8f6a","#8a9a78","#6f8463"]),e(),X,X*.45,X)}for(let E in s)n.add(s[E].mesh(r[E]));n.add(a.mesh(new En({vertexColors:!0}))),wi.bulbs=new _i({color:5592405}),n.add(o.mesh(wi.bulbs,!1));let $=(E,P)=>{let U=E.mesh(P,!1);return n.add(U),U};$(l,or("#8f8779",3,.1,-1,(E,P)=>{E.strokeStyle="rgba(60,50,40,.12)",E.lineWidth=3;for(let U=0;U<5;U++)E.beginPath(),E.moveTo(0,P()*256),E.lineTo(256,P()*256),E.stroke()})),$(c,or("#cbc0aa",4,.07,-2,E=>{E.strokeStyle="rgba(0,0,0,.14)",E.lineWidth=2;for(let P=0;P<=256;P+=64)E.beginPath(),E.moveTo(P,0),E.lineTo(P,256),E.moveTo(0,P),E.lineTo(256,P),E.stroke()})),$(u,or("#e6dccb",5,.09,-3)),$(d,or("#7f9a4d",6,.12,-3));let K=new on().quad(-1600,-1600,1600,452,-.03,"#c2aa7e",.05);$(K,or("#ffffff",7,.08,0)),wi.water=or("#2c6f80",8,.1,0,(E,P)=>{E.strokeStyle="rgba(255,255,255,.16)",E.lineWidth=2;for(let U=0;U<26;U++){let X=P()*256,W=P()*256;E.beginPath(),E.moveTo(X,W),E.quadraticCurveTo(X+12,W-5,X+26,W),E.stroke()}}),$(new on().quad(-1800,452,1800,2200,-.7,"#ffffff",.03),wi.water);let se=new as(1,1);for(let E of S){let P=new mt(se,new En({map:V_(E.text,E.bg,E.fg)}));P.position.set(E.x,E.y,E.z),P.rotation.y=E.ry,P.scale.set(E.w,E.w*.1875,1),n.add(P)}xs=document.createElement("canvas"),xs.width=xs.height=1100;let q=xs.getContext("2d");q.translate(550,550),q.fillStyle="#b9a67c",q.fillRect(-550,-550,1100,1100),q.fillStyle="#3d7f90",q.fillRect(-550,452,1100,100),q.fillStyle="#e9e0c9",q.fillRect(-440,-440,880,892);for(let E=0;E<Je;E++)for(let P=0;P<Je;P++)q.fillStyle=k_[kl(E,P)],q.fillRect(De(E)+8,Se(P)+8,56,56);q.fillStyle="#8a6f4e";for(let E of zh)q.fillRect(E-7,452,14,68);q.fillStyle="#3a3530",q.fillRect(De(2),Se(0)+19,580,2),q.fillRect(De(2),Se(0)+26,580,2)}function Gh(n){let e=h.night;for(let t of wi.fac)t.emissiveIntensity=e*.85;wi.bulbs.color.setRGB(.25+e*1,.25+e*.72,.25+e*.25),wi.water.map.offset.x+=n*.004,wi.water.map.offset.y+=n*.007}var Ad={};function W_(n,e,t,i){let s=[n,e,t,i].join();return Ad[s]||(Ad[s]=new rn(n,e,t).translate(0,i,0))}function ht(n,e,t,i,s,r,a,o=0){let l=new mt(W_(n,e,t,o),In(i));return l.position.set(s,r,a),l.castShadow=!0,l}var X_=new Tn(.028,.028,1.5,6).rotateX(Math.PI/2);function Wh(n){let e=new hn,t={},i=n.dhoti?.22:.18;t.legL=ht(i,.88,.22,n.bottom,.11,.88,0,-.44),t.legR=ht(i,.88,.22,n.bottom,-.11,.88,0,-.44),t.body=ht(.46,.64,.27,n.top,0,1.2,0),t.armL=ht(.13,.62,.15,n.sleeve||n.top,.3,1.5,0,-.31),t.armR=ht(.13,.62,.15,n.sleeve||n.top,-.3,1.5,0,-.31),t.head=ht(.25,.27,.25,n.skin,0,1.67,0),e.add(t.legL,t.legR,t.body,t.armL,t.armR,t.head),t.armL.add(ht(.12,.12,.14,n.skin,0,-.62,0)),t.armR.add(ht(.12,.12,.14,n.skin,0,-.62,0)),n.skirt&&(e.add(ht(.5,.9,.36,n.skirt,0,.46,0),ht(.5,.1,.31,n.skirt,0,1.47,0)),t.legL.visible=t.legR.visible=!1,n.veil&&e.add(ht(.29,.2,.3,n.skirt,0,1.77,-.03))),n.vest&&e.add(ht(.48,.46,.2,n.vest,0,1.24,-.045),ht(.14,.46,.3,n.vest,.17,1.24,0),ht(.14,.46,.3,n.vest,-.17,1.24,0)),n.belt&&e.add(ht(.48,.07,.29,n.belt,0,.95,0));let s=n.hatC||"#ffffff";return n.hat==="turban"?e.add(ht(.33,.17,.33,s,0,1.87,0),ht(.12,.1,.12,s,.08,1.99,0)):n.hat==="topi"?e.add(ht(.23,.1,.31,"#f4f1e6",0,1.85,0)):n.hat==="sola"?e.add(ht(.42,.04,.46,s,0,1.81,0),ht(.27,.14,.3,s,0,1.89,0)):n.hat==="cap"?e.add(ht(.27,.1,.27,s,0,1.85,0),ht(.24,.03,.12,"#1a1a1a",0,1.81,.17)):n.hat==="band"?e.add(ht(.27,.07,.27,s,0,1.76,0),ht(.26,.07,.26,"#15110e",0,1.83,0)):e.add(ht(.26,.08,.26,n.hair||"#15110e",0,1.83,0)),n.skirt&&!n.veil&&e.add(ht(.14,.14,.14,"#15110e",0,1.7,-.17)),n.beard&&e.add(ht(.2,.1,.06,"#1a1512",0,1.57,.12)),n.tache&&e.add(ht(.16,.035,.03,"#1a1512",0,1.62,.13)),t.gun=ht(.05,.1,.36,"#1c1c1e",0,-.62,.16),t.gun.visible=!1,t.armR.add(t.gun),t.stick=new mt(X_,In("#8a6a3c")),t.stick.position.set(0,-.62,.6),t.stick.visible=!1,t.armR.add(t.stick),{g:e,P:t}}function ys(n,e){n.P.gun.visible=e==="revolver"||e==="rifle"||e==="tommy",n.P.gun.scale.z=e==="rifle"?2.6:e==="tommy"?1.7:1,n.P.stick.visible=e==="lathi"}function Wl(n,e){let t=n.P,i=Math.sin(e.phase)*e.amp;t.legL.rotation.x=i,t.legR.rotation.x=-i,t.armL.rotation.x=-i*.8,t.armR.rotation.x=e.aim?-1.5:e.punch>0?-1.9*Math.sin(e.punch*Math.PI):e.carry?-.45+i*.2:i*.8}var ur=["#8d5a3b","#a56b46","#7a4a2e","#b98058","#6b3f28","#9a6240"],q_=["#ece5d3","#f4efe2","#c9b79a","#9aa886","#8aa0b0","#b89a7a","#d9c49a","#a67c5b"],Rd=["#c2362b","#d98a1f","#2f7a5a","#7a2f6b","#2f5f9a","#e0b23a","#b03a5a","#3d8a8a"],Y_={civ_m:{faction:"civ",hp:60,style:()=>({skin:nt(ur),top:nt(q_),bottom:nt(["#f1ede2","#e8e2d2","#cfc7b4","#8a8474"]),dhoti:Math.random()<.5,hat:nt(["topi","turban","",""]),hatC:nt(["#c9402f","#e0b23a","#f1ede2","#d98a1f","#3f6a9a"]),tache:Math.random()<.6})},civ_f:{faction:"civ",hp:50,style:()=>{let n=nt(Rd);return{skin:nt(ur),top:nt(Rd),bottom:n,skirt:n,veil:Math.random()<.5}}},worker:{faction:"civ",hp:70,style:()=>({skin:nt(ur),top:nt(["#e8e2d2","#cfc7b4","#8d5a3b"]),bottom:nt(["#8a8474","#6b6a5a","#e8e2d2"]),dhoti:!0,hat:"turban",hatC:nt(["#b3261e","#c9402f","#d9d2c0"])})},sahib:{faction:"civ",hp:60,style:()=>({skin:"#e3bb9c",top:nt(["#e9e0c8","#b8b2a2","#d8cfb8"]),bottom:nt(["#e9e0c8","#8f897a"]),hat:"sola",hatC:"#e6dcc0",hair:"#7a5a3a",tache:Math.random()<.5})},memsahib:{faction:"civ",hp:50,style:()=>{let n=nt(["#e8d5d5","#d5e0e8","#f0e8c8","#c8dcc8"]);return{skin:"#ecc8ae",top:n,bottom:n,skirt:n,hat:"sola",hatC:"#f4efe2",hair:"#8a6a3a"}}},police:{faction:"police",hp:110,weapon:"lathi",style:()=>({skin:nt(ur),top:"#27375e",bottom:"#27375e",belt:"#3a2a1a",hat:"turban",hatC:"#e0b23a",tache:!0})},soldier:{faction:"police",hp:140,weapon:"rifle",style:()=>({skin:nt(["#e3bb9c","#8d5a3b","#a56b46"]),top:"#8a7f55",bottom:"#8a7f55",belt:"#3a2a1a",hat:"sola",hatC:"#7c7350"})},thug:{faction:"enemy",hp:90,style:()=>({skin:nt(ur),top:nt(["#3a2226","#2a2a30","#4a2a1a"]),bottom:nt(["#3f5f8a","#5a5a4a","#7a3a2a"]),dhoti:!0,hat:"band",hatC:"#b3261e",tache:!0})},guard:{faction:"enemy",hp:110,weapon:"revolver",style:()=>({skin:nt(ur),top:"#1f1f24",bottom:"#ece5d3",hat:"turban",hatC:"#6b1f2a",beard:!0})},imran:{faction:"ally",hp:500,style:()=>({skin:"#a56b46",top:"#5f7d6a",bottom:"#ece5d3",vest:"#2a2a2a",hat:"cap",hatC:"#2a2a2a",beard:!0})},bala:{faction:"ally",hp:400,style:()=>({skin:"#7a4a2e",top:"#f4efe2",bottom:"#f4efe2",dhoti:!0,vest:"#7a1f1f",hat:"turban",hatC:"#d98a1f",tache:!0})},seth:{faction:"ally",hp:160,style:()=>({skin:"#b98058",top:"#f4efe2",bottom:"#f4efe2",dhoti:!0,vest:"#2f2a4a",hat:"turban",hatC:"#8c1c3a",tache:!0})},meera:{faction:"ally",hp:320,style:()=>({skin:"#a56b46",top:"#f1ede2",bottom:"#f1ede2",skirt:"#f1ede2",sleeve:"#2f5f9a"})},pike:{faction:"enemy",hp:520,weapon:"tommy",style:()=>({skin:"#e3bb9c",top:"#b9ad7a",bottom:"#b9ad7a",belt:"#3a2a1a",hat:"cap",hatC:"#b9ad7a",hair:"#b08a4a",tache:!0})},munim:{faction:"civ",hp:60,style:()=>({skin:"#a56b46",top:"#f4efe2",bottom:"#f4efe2",dhoti:!0,vest:"#3a3a3a",hat:"topi"})}},Cd={skin:"#9a6240",top:"#efe8d6",bottom:"#5a5648",vest:"#4a3324",tache:!0},Z_={fist:{melee:!0,dmg:7,rate:.95},lathi:{melee:!0,dmg:11,rate:1.15},revolver:{dmg:10,rate:1.4,range:30},rifle:{dmg:17,rate:2.3,range:55},tommy:{dmg:6,rate:.24,range:30}},Pn=class{constructor(e,t,i,s={}){let r=Y_[e];this.kind=e,this.faction=s.faction||r.faction,this.hp=s.hp||r.hp,this.maxHp=this.hp,this.weapon=s.weapon!==void 0?s.weapon:r.weapon||null,this.ch=Wh(r.style()),this.model=this.ch.g,this.pos=this.model.position,this.pos.set(t,hr(t,i),i),this.heading=s.heading||0,this.mode=s.mode||"wander",this.mission=!!s.mission,this.name=s.name||null,this.acc=s.acc||1,this.alertR=s.alertR===void 0?20:s.alertR,this.guard=!!s.guard,this.target=s.target||null,this.phase=we(6),this.attackT=we(.4,1.4),this.punch=0,this.speed=0,this.dead=!1,this.deadT=0,this.fleeT=0,this.riding=!1,this.stuckT=0,this.wp=null,this.wpT=0,ys(this.ch,this.weapon),h.scene.add(this.model),h.peds.push(this),this.mode==="wander"&&this.initCorner()}initCorner(){let e=Qe(Math.round((this.pos.x+Tt)/gt),0,Je),t=Qe(Math.round((this.pos.z+Tt)/gt),0,Je),i=this.pos.x>=De(e)?1:-1,s=this.pos.z>=Se(t)?1:-1;e+(i>0?0:-1)<0&&(i=1),e+(i>0?0:-1)>Je-1&&(i=-1),t+(s>0?0:-1)<0&&(s=1),t+(s>0?0:-1)>Je-1&&(s=-1),this.c={i:e,j:t,sx:i,sz:s},this.prev=null}nextCorner(){let{i:e,j:t,sx:i,sz:s}=this.c,r=[{i:e+i,j:t,sx:-i,sz:s,w:4},{i:e,j:t+s,sx:i,sz:-s,w:4},{i:e,j:t,sx:-i,sz:s,w:1},{i:e,j:t,sx:i,sz:-s,w:1}].filter(l=>{let c=l.i+(l.sx>0?0:-1),u=l.j+(l.sz>0?0:-1);return c<0||c>Je-1||u<0||u>Je-1?!1:!(this.prev&&l.i===this.prev.i&&l.j===this.prev.j&&l.sx===this.prev.sx&&l.sz===this.prev.sz)});if(!r.length){this.prev=null;return}let a=Math.random()*r.reduce((l,c)=>l+c.w,0),o=r[0];for(let l of r)if(a-=l.w,a<=0){o=l;break}this.prev=this.c,this.c=o}move(e,t,i,s){let r=e-this.pos.x,a=t-this.pos.z;this.heading=ri(this.heading,Math.atan2(r,a),9*s);let o=this.pos.x,l=this.pos.z;this.pos.x+=Math.sin(this.heading)*i*s,this.pos.z+=Math.cos(this.heading)*i*s,Ti(this.pos,.35),_s(this.pos,.4),this.speed=i,Math.hypot(this.pos.x-o,this.pos.z-l)<i*s*.3?this.stuckT+=s:this.stuckT=Math.max(0,this.stuckT-s)}nav(e,t,i,s){if(this.wpT-=s,this.wpT<=0){this.wpT=.4;let r=Math.hypot(e-this.pos.x,t-this.pos.z);this.wp=r<9||dn(this.pos.x,this.pos.z,e,t)?null:Vl(this.pos.x,this.pos.z,e,t)}this.wp?this.move(this.wp.x,this.wp.z,i,s):this.move(e,t,i,s)}update(e){if(this.dead){this.deadT+=e,this.model.rotation.x=-Math.min(1.5708,this.deadT*5),this.pos.y=hr(this.pos.x,this.pos.z)+Math.min(.14,this.deadT),this.deadT>28&&!this.mission&&this.remove();return}let t=h.player,i=h.playerPos();if(this.riding){this.pos.copy(i),t.vehicle||(this.riding=!1,this.model.visible=!0,this.pos.x+=1.2,Ti(this.pos,.4));return}switch(this.speed=0,this.mode){case"wander":{let s=De(this.c.i)+this.c.sx*7.6,r=Se(this.c.j)+this.c.sz*7.6;Math.hypot(s-this.pos.x,r-this.pos.z)<.9?this.nextCorner():this.move(s,r,1.35,e),this.stuckT>2.5&&(this.stuckT=0,this.nextCorner()),this.faction==="police"&&h.wanted>0&&!h.cutscene&&it(this.pos,i)<45&&dn(this.pos.x,this.pos.z,i.x,i.z)&&(this.mode="hostile",this.target=null);break}case"flee":{this.fleeT-=e;let s=Math.atan2(this.pos.x-this.from.x,this.pos.z-this.from.z);this.move(this.pos.x+Math.sin(s)*6,this.pos.z+Math.cos(s)*6,5.2,e),this.stuckT>.6&&(this.from={x:this.pos.x+we(-4,4),z:this.pos.z+we(-4,4)},this.stuckT=0),this.fleeT<=0&&(this.mode="wander",this.initCorner());break}case"follow":{let s=it(this.pos,i);t.vehicle?s<7?(this.riding=!0,this.model.visible=!1):this.nav(i.x,i.z,6.5,e):s>3&&this.nav(i.x,i.z,s>9?7:4.2,e),s>90&&(this.pos.set(i.x+2,0,i.z+2),Ti(this.pos,.4));break}case"goto":{Math.hypot(this.dest.x-this.pos.x,this.dest.z-this.pos.z)<.8?this.mode="stand":this.move(this.dest.x,this.dest.z,this.destSpeed||1.6,e);break}case"hostile":h.cutscene||this.fight(e);break;default:this.guard&&!h.cutscene&&it(this.pos,i)<this.alertR&&dn(this.pos.x,this.pos.z,i.x,i.z)&&this.alert(),this.face&&(this.heading=ri(this.heading,Math.atan2(this.face.x-this.pos.x,this.face.z-this.pos.z),5*e))}this.pos.y=hr(this.pos.x,this.pos.z),this.model.rotation.y=this.heading,this.punch>0&&(this.punch=Math.max(0,this.punch-e*3.2)),this.phase+=this.speed*e*2.1,Wl(this.ch,{phase:this.phase,amp:this.speed>3?.95:this.speed>0?.55:0,punch:this.punch,aim:this.aiming,carry:this.weapon==="lathi"})}alert(){if(!(this.dead||this.mode==="hostile")){this.mode="hostile";for(let e of h.peds)e!==this&&!e.dead&&e.guard&&e.mode==="stand"&&e.faction===this.faction&&it(e.pos,this.pos)<45&&(e.mode="hostile")}}fight(e){let t=h.player,i=this.target;if(i&&i.dead&&(i=this.target=null),!i)if(this.faction==="ally"){let l=40;for(let c of h.peds)if(!c.dead&&c.mode==="hostile"&&c.faction!=="ally"){let u=it(c.pos,this.pos);u<l&&(l=u,i=c)}if(!i){this.aiming=!1,it(this.pos,h.playerPos())>4&&this.nav(h.playerPos().x,h.playerPos().z,5,e);return}}else i=t;if(i===t&&t.dead){this.aiming=!1;return}let s=i===t?h.playerPos():i.pos,r=it(this.pos,s),a=Z_[this.weapon||"fist"],o=this.faction==="police"&&h.wanted<=2&&i===t;if(this.attackT-=e,a.melee||o){this.aiming=!1;let l=i===t&&t.vehicle?3.3:1.75;r>l?this.nav(s.x,s.z,5.3,e):(this.heading=ri(this.heading,Math.atan2(s.x-this.pos.x,s.z-this.pos.z),10*e),this.attackT<=0&&(this.attackT=(a.melee?a.rate:1.2)*we(.8,1.3),this.punch=1,h.sfx.punch(this.pos),i.damage(o?5:a.dmg*we(.7,1.2),this)))}else if(r<90&&dn(this.pos.x,this.pos.z,s.x,s.z)&&r<a.range){if(this.aiming=!0,this.heading=ri(this.heading,Math.atan2(s.x-this.pos.x,s.z-this.pos.z),8*e),r>a.range*.75&&this.move(s.x,s.z,2.2,e),this.attackT<=0){this.attackT=a.rate*we(.75,1.35);let c=i===t?h.playerSpeed():0,u=Math.random()<Qe((.72-r/85-c*.022)*this.acc,.06,.8),d=new z(this.pos.x,1.45,this.pos.z),f=new z(s.x+(u?0:we(-1.5,1.5)),u?1.1:we(.2,2.4),s.z+(u?0:we(-1.5,1.5)));h.fx.tracer(d,f),h.sfx.shot(this.weapon,this.pos),u&&(i===t&&t.vehicle?(t.vehicle.hp-=a.dmg*.6,Math.random()<.4&&i.damage(a.dmg*.5,this)):i.damage(a.dmg*we(.8,1.2),this))}}else this.aiming=!1,this.nav(s.x,s.z,5,e)}damage(e,t){if(this.dead||this.invulnerable||this.faction==="ally"&&t===h.player)return;this.hp-=e,h.fx.blood(this.pos);let i=t===h.player;if(this.hp<=0)return this.die(i);this.faction==="civ"?((this.mode!=="stand"||!this.mission)&&this.flee(t?t.pos||h.playerPos():this.pos,9),i&&h.crime(1)):this.faction==="police"?(i&&!this.mission&&h.crime(4),this.mode="hostile"):this.faction==="enemy"&&(this.mode==="stand"&&this.alert(),this.mode!=="hostile"&&(this.mode="hostile"))}die(e){this.dead=!0,this.mode="dead",this.aiming=!1,this.model.visible=!0,this.riding=!1,Wl(this.ch,{phase:0,amp:0}),e&&(this.faction==="civ"?h.crime(3):this.faction==="police"&&!this.mission&&h.crime(6)),this.faction!=="ally"&&!this.noDrop&&((this.weapon==="revolver"||this.weapon==="rifle"||this.weapon==="tommy")&&Math.random()<.7?h.addPickup({type:"ammo",weapon:this.weapon,n:this.weapon==="tommy"?30:this.weapon==="rifle"?5:8,x:this.pos.x+we(-.6,.6),z:this.pos.z+we(-.6,.6)}):Math.random()<.4&&h.addPickup({type:"money",n:Math.ceil(we(1,this.faction==="enemy"?14:5)),x:this.pos.x,z:this.pos.z}))}flee(e,t){this.dead||this.riding||(this.mode="flee",this.from={x:e.x,z:e.z},this.fleeT=t)}remove(){h.scene.remove(this.model);let e=h.peds.indexOf(this);e>=0&&h.peds.splice(e,1)}},Vh=0;function J_(n,e){let t=Wi(n,e),i=Math.random();return i<.045?"police":t==="civil"||t==="parade"||t==="fort"||t==="cantt"?i<.3?"sahib":i<.42?"memsahib":i<.52&&t==="cantt"?"soldier":i<.75?"civ_m":"civ_f":t==="docks"||t==="mills"||t==="railway"?i<.6?"worker":i<.85?"civ_m":"civ_f":i<.55?"civ_m":i<.88?"civ_f":"worker"}function Id(n){for(let r=h.peds.length-1;r>=0;r--)h.peds[r].update(n);if(Vh-=n,Vh>0)return;Vh=.25;let e=h.playerPos(),t=0;for(let r=h.peds.length-1;r>=0;r--){let a=h.peds[r];if(a.mission)continue;let o=it(a.pos,e);if(o>150||a.mode==="hostile"&&h.wanted===0&&a.faction==="police"&&o>70){a.remove();continue}a.dead||t++}let i=Wi(e.x,e.z),s=i==="bazaar"?42:i==="farm"||i==="sea"?14:30;for(let r=t<s*.6?5:1;r>0&&t<s;r--)K_(e)&&t++}function K_(n){let e=we(6.283),t=we(45,115),i=n.x+Math.sin(e)*t,s=n.z+Math.cos(e)*t,r=Math.round((i+Tt)/gt),a=Math.round((s+Tt)/gt);if(r<0||r>Je||a<0||a>Je)return!1;let o=Math.random()<.5,l=nt([-1,1])*7.6,c=o?Qe(i,-430,430):De(r)+l,u=o?Se(a)+l:Qe(s,-430,430);return cr(c,u)||u>436||Math.hypot(c-n.x,u-n.z)<40?!1:(new Pn(J_(c,u),c,u,{heading:we(6.28)}),!0)}function Xh(n,e){for(let t of h.peds)!t.dead&&t.faction==="civ"&&!t.mission&&t.mode!=="flee"&&it(t.pos,n)<e&&t.flee(n,we(6,11))}var{cyl:$_,sph:ga}=zl,j_=new En({vertexColors:!0}),Q_=new Tn(1,1,1,12).rotateZ(Math.PI/2),Pd=In("#1b1815"),ey={sedan:{name:"Hindustan Saloon",len:4.2,r:1.2,max:27,acc:9,hp:100,wr:.38,wx:.8,wz:[1.3,-1.3],cam:7.5,colors:["#1b1b1f","#4a1c1c","#1c2c4a","#1f3d2c","#d8cfb4","#5a5448"]},roadster:{name:"Bentley Roadster",len:4.2,r:1.2,max:37,acc:14,hp:90,wr:.38,wx:.8,wz:[1.35,-1.3],cam:7.5,colors:["#8c1c1c","#1f3d2c","#e3d9b8","#1c2c4a"]},lorry:{name:"Bedford Lorry",len:6.4,r:1.5,max:19,acc:5.5,hp:190,wr:.5,wx:1,wz:[2.3,-1.9],cam:10.5,colors:["#5a4a3a","#3a4a3a","#6b3a2a","#4a4a52"]},armylorry:{name:"Army Lorry",len:6.4,r:1.5,max:21,acc:6.5,hp:260,wr:.5,wx:1,wz:[2.3,-1.9],cam:10.5,colors:["#5b6140"]},police:{name:"Police Car",len:4.2,r:1.2,max:31,acc:12,hp:150,wr:.38,wx:.8,wz:[1.3,-1.3],cam:7.5,colors:["#1c2740"]},van:{name:"Black Maria",len:5.4,r:1.4,max:23,acc:7,hp:320,wr:.45,wx:.95,wz:[1.8,-1.6],cam:9.5,colors:["#17171a"]},limo:{name:"Rolls Limousine",len:5.2,r:1.25,max:31,acc:11,hp:400,wr:.4,wx:.82,wz:[1.65,-1.6],cam:8.5,colors:["#111114"]},tonga:{name:"Tonga",len:4.6,r:1.1,max:7.5,acc:4,hp:60,wr:.65,wx:.85,wz:[-.5],cam:7.5,colors:["#8c3d2e","#2f6d8c","#3f7a4b","#d59a2a"]}};function Xl(n,e,t,i){let s="#17171a",r=a=>a*t;n.box(0,.72,0,1.6,.5,r(3.9),e),n.box(0,.99,r(1.25),1.12,.42,r(1.45),e),i&&(n.box(0,1.28,r(-.45),1.5,.66,r(1.9),e),n.box(0,1.33,r(-.45),1.53,.34,r(1.55),"#20282e"),n.box(0,1.33,r(-.45),1.3,.34,r(1.93),"#20282e"),n.box(0,1.63,r(-.45),1.52,.07,r(1.94),i));for(let a of[-1,1]){for(let o of[1.3,-1.3])n.box(a*.83,.66,r(o),.32,.26,1.05,s);n.box(a*.86,.43,0,.24,.06,r(1.5),s),n.shape(ga,a*.52,.98,r(1.99),"#f3e7b8",0,.13,.13,.1)}n.box(0,.95,r(1.98),.66,.5,.06,"#b9b9b4"),n.box(0,.5,r(2.04),1.62,.08,.08,"#b9b9b4"),n.box(0,.5,r(-2.02),1.62,.08,.08,"#b9b9b4"),n.shape($_,0,.95,r(-2),s,0,.36,.2,.36,1.5708)}function Ld(n,e,t){let i="#7a5c3a";n.box(0,1.35,1.55,2,1.5,1.4,e),n.box(0,1.6,2,1.7,.55,.55,"#20282e"),n.box(0,1.05,2.75,1.4,.85,1,e),n.box(0,1,3.27,.9,.7,.06,"#b9b9b4"),n.box(0,.6,3.3,2,.1,.1,"#2a2a2a");for(let s of[-1,1])n.shape(ga,s*.62,1.1,3.27,"#f3e7b8",0,.14,.14,.1),n.box(s*1,.85,2.3,.36,.2,1.3,"#17171a"),n.box(s*1.08,1.3,-1.15,.07,.75,4.1,i);n.box(0,.9,-1.15,2.2,.16,4.1,i),n.box(0,1.3,-3.18,2.2,.75,.07,i),n.box(0,1.3,.88,2.2,.75,.07,i),t?n.box(0,2,-1.15,2.14,1.2,4,t):(n.box(-.4,1.4,-.5,1.1,.85,1.1,"#9b7a4e"),n.box(.45,1.3,-1.9,1,.65,1.2,"#8a6a42"))}var ty={sedan:(n,e)=>Xl(n,e,1,e),police:(n,e)=>{Xl(n,e,1,"#e8e4d8"),n.shape(ga,0,1.76,-.2,"#d9a441",0,.16,.16,.16)},limo:(n,e)=>Xl(n,e,1.25,e),roadster:(n,e)=>{Xl(n,e,1,null),n.box(0,1.2,.5,1.3,.36,.05,"#20282e"),n.box(0,.98,-.5,1.4,.16,1.5,"#5a3a22"),n.box(0,1.12,-1.15,1.4,.3,.2,"#5a3a22"),n.box(0,1,-1.6,1.3,.22,.7,e)},lorry:(n,e)=>Ld(n,e,Math.random()<.4?"#8b8468":null),armylorry:(n,e)=>Ld(n,e,"#6a6f4a"),van:(n,e)=>{n.box(0,1.45,-.6,2,1.9,3.4,e),n.box(0,1.3,1.75,1.9,1.5,1.3,e),n.box(0,1.55,2.41,1.6,.5,.05,"#20282e"),n.box(0,1,2.9,1.3,.8,1,e),n.box(0,.95,3.42,.8,.6,.06,"#b9b9b4");for(let t of[-1,1])n.shape(ga,t*.55,1.05,3.4,"#f3e7b8",0,.13,.13,.1),n.box(t*1.01,1.9,-.6,.03,.4,.9,"#3a3f44");n.shape(ga,0,2.5,1.4,"#d9a441",0,.17,.17,.17)},tonga:(n,e)=>{let t="#6b4a2e",i=nt(["#5a3a22","#2a2420","#8a6a4a","#d8cfc0"]);n.box(0,1,-.5,1.4,.12,1.7,t),n.box(0,1.35,-1.3,1.4,.6,.1,t),n.box(0,1.2,-.5,1.2,.2,.8,"#8c1c1c"),n.box(0,2.3,-.5,1.6,.08,1.9,e);for(let s of[-1,1]){for(let r of[.3,-1.3])n.box(s*.68,1.7,r,.05,1.2,.05,t);n.box(s*.5,1,1.4,.06,.06,2.4,t)}n.box(0,1.25,2.3,.5,.6,1.5,i),n.box(0,1.75,3.1,.3,.75,.35,i,0,.5),n.box(0,2.05,3.45,.26,.3,.6,i);for(let s of[-1,1])for(let r of[1.75,2.85])n.box(s*.17,.5,r,.13,1,.14,i);n.box(0,1.2,1.5,.08,.5,.08,"#15110e",0,-.5)}},Dd=new Map;function ny(n,e){let t=n+e+(n==="lorry"?Math.random()<.5:""),i=Dd.get(t);if(!i){let s=new on;ty[n](s,e),i=s.geometry(),Dd.set(t,i)}return i}var Xi=class{constructor(e,t,i,s=0,r={}){let a=this.spec=ey[e];this.type=e,this.color=r.color||nt(a.colors),this.model=new hn,this.pos=this.model.position,this.pos.set(t,0,i),this.body=new mt(ny(e,this.color),j_),this.body.castShadow=!0,this.model.add(this.body),this.wheels=[];for(let o of a.wz)for(let l of[-1,1]){let c=new mt(Q_,In("#141414"));c.scale.set(e==="tonga"?.08:.22,a.wr,a.wr),c.position.set(l*a.wx,a.wr,o),c.castShadow=!0,this.model.add(c),this.wheels.push(c)}this.heading=s,this.vx=0,this.vz=0,this.fs=0,this.steer=0,this.hp=r.hp||a.hp,this.maxHp=this.hp,this.minHp=r.minHp||0,this.ai=r.ai||null,this.driver=!!r.ai,this.mission=!!r.mission,this.ambient=!!r.ambient,this.locked=!!r.locked,this.target=r.target||null,this.keep=r.keep||0,this.occupants=r.occupants||0,this.occKind=r.occKind||"police",this.gunner=!!r.gunner,this.gunT=2,this.cruise=we(8,11),this.blockT=0,this.ignoreT=0,this.stuckT=0,this.revT=0,this.revS=0,this.dead=!1,this.burnT=-1,this.deadT=0,this.smokeT=0,this.hornT=0,this.model.rotation.y=s,h.scene.add(this.model),h.vehicles.push(this)}setTraffic(e,t){this.ai="traffic",this.driver=!0,this.na=e,this.nb=t}nearestTraffic(){let e=Qe(Math.round((this.pos.x+Tt)/gt),0,Je),t=Qe(Math.round((this.pos.z+Tt)/gt),0,Je);this.setTraffic({i:e,j:t},{i:e,j:t}),this.pickNext()}pickNext(){let e=this.na,t=this.nb,i=[[1,0],[-1,0],[0,1],[0,-1]].map(([r,a])=>({i:t.i+r,j:t.j+a})).filter(r=>r.i>=0&&r.i<=Je&&r.j>=0&&r.j<=Je&&!(r.i===e.i&&r.j===e.j)),s=i.find(r=>r.i-t.i===t.i-e.i&&r.j-t.j===t.j-e.j);this.na=t,this.nb=s&&Math.random()<.5?s:nt(i)}setRoute(e,t){this.ai="route",this.driver=!0,this.route=e,this.ri=0,this.routeSpeed=t,this.arrived=!1}blockedAhead(){if(this.ignoreT>0)return!1;let e=Math.sin(this.heading),t=Math.cos(this.heading),i=6.5+Math.abs(this.fs)*.7,s=(r,a,o)=>{let l=r.x-this.pos.x,c=r.z-this.pos.z,u=l*e+c*t;return u>.5&&u<o&&Math.abs(l*t-c*e)<a};for(let r of h.vehicles)if(r!==this&&!r.dead&&s(r.pos,2,i+2))return!0;for(let r of h.peds)if(!r.dead&&!r.riding&&s(r.pos,1.3,i))return!0;return!h.player.vehicle&&s(h.player.pos,1.4,i)}drive(e,t,i){let s=Bh(this.heading,Math.atan2(e-this.pos.x,t-this.pos.z));return Math.abs(s)>.55&&(i=Math.min(i,8)),{thr:i<=0?0:this.fs<i-.5?.8:this.fs>i+1.5?-.6:0,steer:Qe(s*2.4,-1,1),hb:i<=0,a:s}}think(e){if(this.ignoreT-=e,this.ai==="traffic"){let o=this.na,l=this.nb,c=De(o.i),u=Se(o.j),d=Math.sign(De(l.i)-c),f=Math.sign(Se(l.j)-u),p=(this.pos.x-c)*d+(this.pos.z-u)*f;if(p>gt-9||!d&&!f)return this.pickNext(),{thr:0,steer:0,hb:!1};let x=Math.min(p+9,gt),M=p>gt-22||p<8?5.5:this.cruise;return this.blockedAhead()?(M=0,this.blockT+=e,this.blockT>5&&(this.ignoreT=2,this.blockT=0,this.horn())):this.blockT=0,this.drive(c+d*x+f*3,u+f*x-d*3,Math.min(M,this.spec.max))}if(this.ai==="route"){let o=this.route[this.ri];if(!o)return this.ai=null,this.driver=!1,this.arrived=!0,{thr:0,steer:0,hb:!0};if(Math.hypot(o.x-this.pos.x,o.z-this.pos.z)<7)return this.ri++,{thr:0,steer:0,hb:!1};let l=this.routeSpeed;return this.blockedAhead()?(l=0,this.blockT+=e,this.blockT>2.5&&(this.ignoreT=3,this.blockT=0,this.horn())):this.blockT=0,this.unstick(this.drive(o.x,o.z,l),l,e)}let t=this.target||h.player;if(t.dead)return this.ai=null,{thr:0,steer:0,hb:!0};let i=t===h.player?h.playerPos():t.pos,s=it(this.pos,i),r=s<55&&dn(this.pos.x,this.pos.z,i.x,i.z)?i:Vl(this.pos.x,this.pos.z,i.x,i.z),a=this.spec.max;if(this.keep&&s<this.keep&&(a=0),this.occupants>0&&t===h.player&&!h.cutscene){let o=!h.player.vehicle;(o&&s<17||!o&&s<9&&h.playerSpeed()<2)&&(a=0,Math.abs(this.fs)<3&&this.dismount())}if(this.gunner&&s<40&&!h.cutscene&&(this.gunT-=e,this.gunT<=0&&dn(this.pos.x,this.pos.z,i.x,i.z))){this.gunT=we(.9,1.7);let o=Math.random()<.3;h.fx.tracer(new z(this.pos.x,1.4,this.pos.z),new z(i.x+(o?0:we(-2,2)),1,i.z+(o?0:we(-2,2)))),h.sfx.shot("revolver",this.pos),o&&(t===h.player&&h.player.vehicle?(h.player.vehicle.hp-=7,Math.random()<.3&&h.player.damage(5,this)):t.damage(9,this))}return this.unstick(this.drive(r.x,r.z,a),a,e)}unstick(e,t,i){return this.revT>0?(this.revT-=i,{thr:-1,steer:this.revS,hb:!1}):(t>0&&Math.abs(this.fs)<1?(this.stuckT+=i,this.stuckT>1.2&&(this.stuckT=0,this.revT=1.2,this.revS=e.a>0?-1:1)):this.stuckT=0,e)}dismount(){let e=Math.cos(this.heading),t=-Math.sin(this.heading);for(let i=0;i<this.occupants;i++){let s=i%2?-1:1,r={x:this.pos.x+e*s*2.2,z:this.pos.z+t*s*2.2-(i>1?1.5:0)};Ti(r,.4);let a=this.occKind==="police"||this.occKind==="soldier",o=new Pn(this.occKind,r.x,r.z,{mode:"hostile",mission:this.mission,weapon:this.occWeapon||(a?h.copWeapon():void 0),faction:this.occFaction});this.onDismount&&this.onDismount(o)}this.occupants=0,this.ai=null,this.driver=!1}horn(){this.hornT<=0&&(this.hornT=1.5,h.sfx.horn(this.pos,this.type==="tonga"))}update(e){if(this.hornT-=e,this.dead){this.deadT+=e,this.deadT<6&&Math.random()<.3&&h.fx.smoke(this.pos,1.6,!0),this.deadT>45&&!this.mission&&this.remove();return}let t=this.spec,i=h.player.vehicle===this,s={thr:0,steer:0,hb:!this.ai};if(i){let u=h.keys;s=h.cutscene?{thr:0,steer:0,hb:!0}:{thr:Qe((u.KeyW||u.ArrowUp?1:0)-(u.KeyS||u.ArrowDown?1:0)+(Math.abs(h.axis.y)>.25?Math.sign(h.axis.y):0),-1,1),steer:Qe((u.KeyA||u.ArrowLeft?1:0)-(u.KeyD||u.ArrowRight?1:0)-h.axis.x*1.3,-1,1),hb:!!u.Space}}else this.ai&&(s=this.think(e));this.steer+=(s.steer-this.steer)*(1-Math.exp(-9*e)),this.heading+=this.steer*(.75/(1+Math.abs(this.fs)*.12))*(this.fs/2.6)*e*(s.hb&&i?1.5:1);let r=Math.sin(this.heading),a=Math.cos(this.heading),o=this.vx*r+this.vz*a,l=this.vx*a-this.vz*r,c=this.hp<t.hp*.3?.65:1;s.thr>0?o+=t.acc*s.thr*e*(o<0?2.5:1)*c:s.thr<0?o+=(o>.5?-24:-t.acc*.6)*-s.thr*e:o*=Math.exp(-.5*e),s.hb&&(o*=Math.exp(-(i?2.4:4)*e)),o=Qe(o,-t.max*.3,t.max*c),l*=Math.exp(-(s.hb&&i?2.2:8)*e),this.fs=o,this.vx=r*o+a*l,this.vz=a*o-r*l,this.pos.x+=this.vx*e,this.pos.z+=this.vz*e;for(let u of[t.len*.28,-t.len*.28]){let d={x:this.pos.x+r*u,z:this.pos.z+a*u},f=d.x,p=d.z;if(!Ti(d,t.r))continue;let x=d.x-f,M=d.z-p,g=Math.hypot(x,M)||1;this.pos.x+=x,this.pos.z+=M;let m=(this.vx*x+this.vz*M)/g;m<0&&(this.vx-=x/g*m*1.3,this.vz-=M/g*m*1.3,this.impact(-m))}_s(this.pos,1.6),this.model.rotation.y=this.heading,this.body.rotation.z=-this.steer*this.fs*.0035;for(let u of this.wheels)u.rotation.x+=this.fs/t.wr*e;this.hp<t.hp*.4&&(this.smokeT-=e,this.smokeT<=0&&(this.smokeT=.12,h.fx.smoke({x:this.pos.x+r*t.len*.4,z:this.pos.z+a*t.len*.4},1.1,this.hp<t.hp*.15))),this.hp<this.minHp&&(this.hp=this.minHp),this.hp<=0&&this.burnT<0&&(this.burnT=3.2,this.ai=null,this.driver=!1),this.burnT>=0&&(this.burnT-=e,h.fx.fire(this.pos,1.2),this.burnT<=0&&this.destroy())}impact(e){e<4||(this.hp-=(e-4)*2.2,h.sfx.crash(this.pos,e),h.player.vehicle===this&&(h.cam.shake=Math.min(.6,e*.03),e>15&&h.player.damage((e-15)*1.5,null)))}destroy(){if(!this.dead){this.dead=!0,this.ai=null,this.vx=this.vz=this.fs=0,this.body.material=Pd;for(let e of this.wheels)e.material=Pd;h.player.vehicle===this&&(h.exitVehicle(!0),h.player.damage(70,null)),h.explode(this.pos,7,120,!1)}}remove(){h.scene.remove(this.model);let e=h.vehicles.indexOf(this);e>=0&&h.vehicles.splice(e,1)}};function xa(n){let e=[];for(let t=0;t<n.length-1;t++){let i=De(n[t][0]),s=Se(n[t][1]),r=De(n[t+1][0]),a=Se(n[t+1][1]),o=Math.hypot(r-i,a-s),l=(r-i)/o,c=(a-s)/o;e.push({x:i+l*11+c*3,z:s+c*11-l*3},{x:r-l*11+c*3,z:a-c*11-l*3})}return e}var qh=0;function iy(n,e){let t=Wi(n,e),i=Math.random();return i<.04?"police":t==="docks"||t==="mills"||t==="railway"?i<.45?"lorry":i<.7?"tonga":"sedan":t==="civil"||t==="parade"||t==="fort"?i<.2?"roadster":i<.75?"sedan":i<.9?"tonga":"lorry":t==="cantt"?i<.4?"armylorry":"sedan":i<.4?"tonga":i<.8?"sedan":"lorry"}function Nd(n){let e=h.vehicles;for(let r=e.length-1;r>=0;r--)e[r].update(n);for(let r=0;r<e.length;r++)for(let a=r+1;a<e.length;a++){let o=e[r],l=e[a],c=l.pos.x-o.pos.x,u=l.pos.z-o.pos.z,d=o.spec.r+l.spec.r+.5,f=c*c+u*u;if(f>=d*d||f<1e-6)continue;let p=Math.sqrt(f),x=c/p,M=u/p,g=(d-p)/2,m=o.dead?6:o.spec.r*o.spec.r,b=l.dead?6:l.spec.r*l.spec.r,C=b/(m+b),w=m/(m+b);o.pos.x-=x*g*2*C,o.pos.z-=M*g*2*C,l.pos.x+=x*g*2*w,l.pos.z+=M*g*2*w;let R=(o.vx-l.vx)*x+(o.vz-l.vz)*M;if(R>0&&(o.vx-=x*R*C*1.2,o.vz-=M*R*C*1.2,l.vx+=x*R*w*1.2,l.vz+=M*R*w*1.2,o.dead||o.impact(R*.8),l.dead||l.impact(R*.8),R>5&&!h.cutscene))for(let[A,_]of[[o,l],[l,o]])h.player.vehicle===A&&_.type==="police"&&!_.mission&&_.ai==="traffic"&&h.crime(2)}let t=h.player;for(let r of e){let a=Math.hypot(r.vx,r.vz);if(r.dead&&a<.1)continue;let o=r.spec.r+.35,l=t.vehicle===r;for(let c of h.peds){if(c.dead||c.riding)continue;let u=c.pos.x-r.pos.x,d=c.pos.z-r.pos.z,f=Math.hypot(u,d);f>=o||f<1e-4||(c.pos.x=r.pos.x+u/f*o,c.pos.z=r.pos.z+d/f*o,a>4.5&&r.vx*u+r.vz*d>0&&(c.damage(a*7,l?t:null),h.sfx.punch(c.pos)))}if(!t.vehicle&&!t.dead){let c=t.pos.x-r.pos.x,u=t.pos.z-r.pos.z,d=Math.hypot(c,u);d<o&&d>1e-4&&(t.pos.x=r.pos.x+c/d*o,t.pos.z=r.pos.z+u/d*o,a>6&&r.vx*c+r.vz*u>0&&t.damage(a*2.2,r))}}if(qh-=n,qh>0)return;qh=.4;let i=h.playerPos(),s=0;for(let r=e.length-1;r>=0;r--){let a=e[r];if(!a.ambient||t.vehicle===a)continue;let o=it(a.pos,i);if(o>210&&t.lastVehicle!==a){a.remove();continue}if(o>420){a.remove();continue}a.dead||s++}for(let r=s<8?4:1;r>0&&s<15;r--)sy(i)&&s++}function sy(n){let e=h.vehicles,t=Qe(Math.round((n.x+Tt)/gt)+Math.floor(we(-3,4)),0,Je),i=Qe(Math.round((n.z+Tt)/gt)+Math.floor(we(-3,4)),0,Je),s=nt([[1,0],[-1,0],[0,1],[0,-1]]),r=t+s[0],a=i+s[1];if(r<0||r>Je||a<0||a>Je)return!1;let o=Math.random()<.22,l=o?5.1:3,c=we(14,58),u=De(t)+s[0]*c+s[1]*l,d=Se(i)+s[1]*c-s[0]*l,f=Math.hypot(u-n.x,d-n.z);if(f<75||f>190)return!1;for(let M of e)if(Math.hypot(M.pos.x-u,M.pos.z-d)<13)return!1;let p=iy(u,d),x=new Xi(o&&p==="police"?"sedan":p,u,d,Math.atan2(s[0],s[1]),{ambient:!0});return o||(x.setTraffic({i:t,j:i},{i:r,j:a}),x.vx=s[0]*7,x.vz=s[1]*7),!0}function Ud(n,e){let t=null,i=e;for(let s of h.vehicles){if(s.dead)continue;let r=it(s.pos,n)-s.spec.r;r<i&&(i=r,t=s)}return t}var Zn={fist:{name:"Fists",melee:!0,dmg:15,range:1.9,rate:.4},lathi:{name:"Lathi",melee:!0,dmg:36,range:2.6,rate:.58},revolver:{name:"Webley Revolver",dmg:40,range:75,rate:.4,clip:6,spread:.012},rifle:{name:"Lee-Enfield Rifle",dmg:95,range:190,rate:1,clip:5,spread:.003},tommy:{name:"Thompson Gun",dmg:25,range:65,rate:.085,clip:30,spread:.03},bomb:{name:"Desi Bomb",thrown:!0,rate:.9}},Fd=["fist","lathi","revolver","rifle","tommy","bomb"],ry=tt(8,4,-1),ay=tt(8,9,-1),dr=tt(4,4,-1),$l=[],jl=[],Ma,Ms;function oy(){let n=document.createElement("canvas");n.width=n.height=64;let e=n.getContext("2d"),t=e.createRadialGradient(32,32,0,32,32,32);return t.addColorStop(0,"rgba(255,255,255,1)"),t.addColorStop(.5,"rgba(255,255,255,.5)"),t.addColorStop(1,"rgba(255,255,255,0)"),e.fillStyle=t,e.fillRect(0,0,64,64),new rs(n)}function ly(){let n=oy();for(let i=0;i<150;i++){let s=new kr(new Zs({map:n,transparent:!0,depthWrite:!1}));s.visible=!1,h.scene.add(s),$l.push({s,life:0})}for(let i=0;i<24;i++){let s=new Hr(new zt().setFromPoints([new z,new z]),new Ks({color:16771496,transparent:!0}));s.visible=!1,s.frustumCulled=!1,h.scene.add(s),jl.push({l:s,life:0})}Ma=new Kr(16760944,0,40),h.scene.add(Ma);let e=new zt,t=[];for(let i=0;i<1400;i++)t.push(we(-35,35),we(0,30),we(-35,35));e.setAttribute("position",new pt(t,3)),Ms=new Gr(e,new $s({color:11057352,size:.09,transparent:!0,opacity:.7})),Ms.visible=!1,Ms.frustumCulled=!1,h.scene.add(Ms)}var Od=0;function vs(n,e,t,i,s,r,a,o,l,c=0,u=0){let d=$l[Od=(Od+1)%$l.length];d.s.position.set(n,e,t),d.s.material.color.set(i),d.s.material.blending=l?ea:Hi,d.s.scale.setScalar(s),d.s.visible=!0,d.life=d.max=r,d.vy=a,d.grow=o,d.vx=c,d.vz=u,d.size=s}Object.assign(h.fx,{smoke:(n,e=1,t=!1)=>vs(n.x+we(-.3,.3),1.2,n.z+we(-.3,.3),t?"#26221f":"#8a8680",e,1.6,1.8,1.4,!1),fire:(n,e=1)=>vs(n.x+we(-.8,.8),1+we(1),n.z+we(-.8,.8),nt(["#ff8a1f","#ffc23f","#ff5a1f"]),e,.5,2.5,.8,!0),blood:n=>{for(let e=0;e<3;e++)vs(n.x,1.2,n.z,"#7a0f0f",.28,.45,-1,.2,!1,we(-1.5,1.5),we(-1.5,1.5))},spark:n=>{for(let e=0;e<3;e++)vs(n.x,n.y,n.z,"#ffd98a",.22,.25,we(1,3),0,!0,we(-2,2),we(-2,2));vs(n.x,n.y,n.z,"#b0a898",.5,.6,.6,1,!1)},tracer:(n,e)=>{let t=jl.find(s=>s.life<=0)||jl[0],i=t.l.geometry.attributes.position;i.setXYZ(0,n.x,n.y,n.z),i.setXYZ(1,e.x,e.y,e.z),i.needsUpdate=!0,t.l.visible=!0,t.life=.07},flash:(n,e,t,i)=>{Ma.position.set(n,e,t),Ma.intensity=i},boom:(n,e)=>{for(let t=0;t<16;t++)vs(n.x+we(-e,e)*.35,.5+we(2.5),n.z+we(-e,e)*.35,nt(["#ff8a1f","#ffc23f","#ff5a1f","#fff0b0"]),we(2,4.5),we(.4,.9),we(1,5),3,!0);for(let t=0;t<8;t++)vs(n.x+we(-e,e)*.4,1+we(3),n.z+we(-e,e)*.4,"#2a2623",we(3,5),we(1.5,2.6),we(2,4),2,!1);h.fx.flash(n.x,3,n.z,900)}});function cy(n){for(let e of $l)if(!(e.life<=0)){if(e.life-=n,e.life<=0){e.s.visible=!1;continue}e.s.position.x+=e.vx*n,e.s.position.y+=e.vy*n,e.s.position.z+=e.vz*n,e.s.scale.setScalar(e.size+(e.max-e.life)*e.grow),e.s.material.opacity=Math.min(1,e.life/e.max*1.6)}for(let e of jl)e.life>0&&(e.life-=n,e.l.material.opacity=e.life/.07,e.life<=0&&(e.l.visible=!1));if(Ma.intensity*=Math.exp(-14*n),Ms.visible=h.rain,h.rain){let e=Ms.geometry.attributes.position,t=h.camera.position;for(let i=0;i<e.count;i++){let s=e.getY(i)-34*n;s<0&&(s+=30),e.setY(i,s)}e.needsUpdate=!0,Ms.position.set(t.x,t.y-12,t.z)}}function kd(){ly();let n=Wh(Cd);h.scene.add(n.g),h.player={ch:n,model:n.g,pos:n.g.position,heading:0,hp:100,maxHp:100,vehicle:null,lastVehicle:null,dead:!1,owned:{fist:!0},ammo:{revolver:0,rifle:0,tommy:0,bomb:0},clip:{revolver:0,rifle:0,tommy:0},cur:"fist",cool:0,punch:0,reload:0,phase:0,vy:0,faceT:0,speed:0,god:0,damage(e,t){this.dead||h.cutscene||this.god>0||(this.hp-=e,h.ui.hurt(),h.cam.shake=Math.max(h.cam.shake,.12),this.hp<=0&&(this.hp=0,h.playerDown("wasted")))}},h.playerPos=()=>h.player.vehicle?h.player.vehicle.pos:h.player.pos,h.playerSpeed=()=>h.player.vehicle?Math.abs(h.player.vehicle.fs):h.player.speed,by()}function Yi(n,e=0){let t=h.player;n!=="bomb"&&!t.owned[n]&&(t.owned[n]=!0,Zn[n].clip&&(t.clip[n]=Zn[n].clip),t.cur=n,ys(t.ch,n)),n==="bomb"&&(t.owned.bomb=!0),e&&(t.ammo[n]=(t.ammo[n]||0)+e)}function Kh(n){let e=h.player;!e.owned[n]||n==="bomb"&&e.ammo.bomb<=0||(e.cur=n,e.reload=0,ys(e.ch,n),h.sfx.click())}h.enterVehicle=n=>{let e=h.player;if(n.locked){h.ui.toast("It is locked.");return}if(n.driver&&n.ai){let t=Math.cos(n.heading),i=-Math.sin(n.heading),s=n.type==="police"||n.type==="armylorry",r=new Pn(s?"police":n.type==="tonga"?"worker":"civ_m",n.pos.x-t*2.2,n.pos.z-i*2.2,{mode:s?"hostile":"flee"});s?h.crime(4):(r.from={x:n.pos.x,z:n.pos.z},r.fleeT=10,Math.random()<.5&&h.crime(1))}n.occupants&&!n.mission&&(n.occupants=0),n.ai=null,n.driver=!0,e.vehicle=n,e.lastVehicle=n,e.model.visible=!1,h.cam.idle=9,h.sfx.door()};h.exitVehicle=n=>{let e=h.player,t=e.vehicle;if(!t)return;let i=Math.cos(t.heading),s=-Math.sin(t.heading),r=t.spec.r+1.1,a=[[i*r,s*r],[-i*r,-s*r],[-Math.sin(t.heading)*(t.spec.len/2+1.2),-Math.cos(t.heading)*(t.spec.len/2+1.2)]],o=a.find(([c,u])=>!cr(t.pos.x+c,t.pos.z+u))||a[0];e.pos.set(t.pos.x+o[0],0,t.pos.z+o[1]),_s(e.pos,.5);let l=Math.abs(t.fs);e.vehicle=null,t.driver=!1,e.model.visible=!0,e.heading=t.heading,!n&&l>9&&e.damage(l*1.4,null),h.sfx.door()};var pn=new z,tn=new z,qi=new z;function hy(n,e,t,i){let s=wd(n,e,t),r=null,a=(o,l,c,u)=>{let d=o-n.x,f=l-n.y,p=c-n.z,x=d*e.x+f*e.y+p*e.z;return x<i||x>s?!1:d*d+f*f+p*p-x*x<u*u?(s=x,!0):!1};for(let o of h.peds)o.dead||o.riding||a(o.pos.x,1.4,o.pos.z,.42)|a(o.pos.x,.6,o.pos.z,.42)&&(r=o);for(let o of h.vehicles)o===h.player.vehicle||o.dead||a(o.pos.x,1,o.pos.z,o.spec.r+.45)&&(r=o);for(let o of h.targets)o.hp>0&&a(o.pos.x,1.5,o.pos.z,o.r)&&(r=o);return{t:s,hit:r}}function uy(){let n=h.player,e=Zn[n.cur];if(n.cool>0||n.reload>0)return;let t=h.cam.yaw;if(e.melee){if(n.vehicle)return;n.cool=e.rate,n.punch=1,n.faceT=.5,n.heading=t;let l=null,c=e.range;for(let u of h.peds){if(u.dead||u.riding)continue;let d=u.pos.x-n.pos.x,f=u.pos.z-n.pos.z,p=Math.hypot(d,f);p<c&&(d*Math.sin(t)+f*Math.cos(t))/(p||1)>.25&&(c=p,l=u)}l?(l.damage(e.dmg*we(.85,1.2),n),h.sfx.punch(n.pos,!0),n.cur==="lathi"&&(h.cam.shake=.08)):h.sfx.swing();return}if(e.thrown){if(n.vehicle||n.ammo.bomb<=0)return;n.cool=e.rate,n.punch=1,n.faceT=.5,n.ammo.bomb--,h.camera.getWorldDirection(tn);let l=new mt(new os(.16,8,6),In("#2a2420"));l.position.set(n.pos.x,1.6,n.pos.z),h.scene.add(l),h.projectiles.push({mesh:l,vx:tn.x*17,vy:tn.y*17+5.5,vz:tn.z*17,life:2.6}),n.ammo.bomb<=0&&Kh("fist");return}if(n.clip[n.cur]<=0){n.ammo[n.cur]>0?$h():(h.sfx.click(),n.cool=.3);return}if(n.clip[n.cur]--,n.cool=e.rate,n.faceT=.7,n.vehicle||(n.heading=t),h.camera.getWorldDirection(tn),tn.x+=we(-1,1)*e.spread,tn.y+=we(-1,1)*e.spread,tn.z+=we(-1,1)*e.spread,tn.normalize(),pn.copy(h.camera.position),h.touch){let l=.9,c=null;for(let u of h.peds){if(u.dead||u.riding||u.mode!=="hostile"&&u.faction!=="enemy")continue;qi.set(u.pos.x-pn.x,1.2-pn.y,u.pos.z-pn.z);let d=qi.length();if(d>e.range)continue;let f=qi.dot(tn)/d;f>l&&dn(pn.x,pn.z,u.pos.x,u.pos.z)&&(l=f,c=u)}c&&(tn.set(c.pos.x-pn.x+we(-1,1)*e.spread*20,1.2-pn.y,c.pos.z-pn.z+we(-1,1)*e.spread*20).normalize(),h.cam.yaw=ri(h.cam.yaw,Math.atan2(tn.x,tn.z),.25))}let i=h.playerPos(),s=Math.hypot(pn.x-i.x,pn.z-i.z)*.8+(n.vehicle?2:.4),r=hy(pn,tn,e.range,s);qi.copy(pn).addScaledVector(tn,r.t);let a=i.x+Math.sin(t)*.7,o=i.z+Math.cos(t)*.7;h.fx.tracer(new z(a,1.45,o),qi.clone()),h.fx.flash(a,1.5,o,60),h.sfx.shot(n.cur,i),h.cam.pitch+=.008,h.cam.shake=Math.max(h.cam.shake,n.cur==="rifle"?.12:.05),r.hit instanceof Pn?r.hit.damage(e.dmg*we(.9,1.15),n):r.hit instanceof Xi?(r.hit.hp-=e.dmg*.45,h.fx.spark(qi),r.hit.driver&&r.hit.ai==="traffic"&&Math.random()<.3&&h.crime(1)):r.hit?(r.hit.damage(e.dmg*.5),h.fx.spark(qi)):r.t<e.range&&h.fx.spark(qi),Xh(i,45);for(let l of h.peds)if(!l.dead&&l.faction==="police"&&!l.mission&&it(l.pos,i)<55){Math.random()<.25&&h.crime(1);break}for(let l of h.peds)!l.dead&&l.guard&&l.mode==="stand"&&it(l.pos,i)<60&&l.alert();n.clip[n.cur]<=0&&n.ammo[n.cur]>0&&$h()}function $h(){let n=h.player,e=Zn[n.cur];!e.clip||n.reload>0||n.clip[n.cur]>=e.clip||n.ammo[n.cur]<=0||(n.reload=n.cur==="tommy"?1.8:1.3,h.sfx.reload())}function fy(){let n=h.player,e=Zn[n.cur],t=Math.min(e.clip-n.clip[n.cur],n.ammo[n.cur]);n.clip[n.cur]+=t,n.ammo[n.cur]-=t}h.explode=(n,e,t,i)=>{let s=h.player,r=h.playerPos();h.fx.boom(n,e),h.sfx.boom(n);let a=it(n,r);h.cam.shake=Math.max(h.cam.shake,Qe(1.2-a/40,0,.9));for(let o of h.peds){let l=it(o.pos,n);l<e&&o.damage(t*(1-l/e)+12,i?s:null)}for(let o of h.vehicles){if(o.dead)continue;let l=it(o.pos,n);l<e+1.5&&l>.01&&(o.hp-=t*(1-l/(e+1.5))*1.3)}for(let o of h.targets){let l=it(o.pos,n);o.hp>0&&l<e+o.r&&o.damage(t*(1-l/(e+o.r+2)))}!s.vehicle&&a<e&&s.damage(t*.5*(1-a/e),null),Xh(n,70),i&&h.crime(2)};function dy(n){let e=h.player,t=h.keys,i=h.cutscene;if(e.cool-=n,e.god-=n,e.faceT-=n,e.punch>0&&(e.punch=Math.max(0,e.punch-n*3.4)),e.dead){e.model.rotation.x=Math.max(-1.5708,e.model.rotation.x-n*5);return}if(e.reload>0&&(e.reload-=n,e.reload<=0&&fy()),!i){for(let x=0;x<6;x++)h.pressed["Digit"+(x+1)]&&Kh(Fd[x]);if(h.mouse.wheel){let x=Fd.filter(M=>e.owned[M]&&(M!=="bomb"||e.ammo.bomb>0));Kh(x[(x.indexOf(e.cur)+Math.sign(h.mouse.wheel)+x.length)%x.length])}if(h.pressed.KeyR&&$h(),h.pressed.KeyF)if(e.vehicle)h.exitVehicle();else{let x=Ud(e.pos,2.4);x&&h.enterVehicle(x)}h.mouse.l&&(!e.vehicle||e.cur==="revolver"||e.cur==="tommy")&&uy()}if(e.vehicle){e.pos.copy(e.vehicle.pos),e.speed=0,h.pressed.KeyH&&e.vehicle.horn(),h.pressed.KeyQ&&h.sfx.radio();return}let s=0,r=0;i||(s=(t.KeyD||t.ArrowRight?1:0)-(t.KeyA||t.ArrowLeft?1:0)+h.axis.x,r=(t.KeyW||t.ArrowUp?1:0)-(t.KeyS||t.ArrowDown?1:0)+h.axis.y);let a=h.cam.yaw,o=Math.sin(a),l=Math.cos(a),c=o*r-l*s,u=l*r+o*s,d=Math.hypot(c,u),f=h.mouse.r&&Zn[e.cur].clip&&!i;if(e.aiming=f,d>0){c/=d,u/=d;let x=f?2.6:t.ShiftLeft||t.ShiftRight||Math.hypot(h.axis.x,h.axis.y)>.92?7.4:4.7;e.speed=x,!f&&e.faceT<=0&&(e.heading=ri(e.heading,Math.atan2(c,u),13*n)),e.pos.x+=c*x*n,e.pos.z+=u*x*n,e.phase+=x*n*2}else e.speed=0;(f||e.faceT>0)&&(e.heading=ri(e.heading,a,16*n)),Ti(e.pos,.4),_s(e.pos,.5);let p=hr(e.pos.x,e.pos.z);h.pressed.Space&&e.pos.y<=p+.01&&!i&&(e.vy=5.2),e.vy-=15*n,e.pos.y+=e.vy*n,e.pos.y<=p&&(e.pos.y=p,e.vy=0),e.model.rotation.set(0,e.heading,0),Wl(e.ch,{phase:e.phase,amp:e.speed>5?1:e.speed>0?.6:0,punch:e.punch,aim:f||e.faceT>0&&Zn[e.cur].clip,carry:e.cur==="lathi"})}function Hd(n){let e=h.player,t=h.cam,i=h.camera,s=e.vehicle;t.yaw-=h.mouse.dx*.0024,t.pitch=Qe(t.pitch-h.mouse.dy*.0022,-1.2,.55),h.mouse.dx||h.mouse.dy?t.idle=0:t.idle+=n;let r=4.4,a=.55,o=1.6;s?(r=s.spec.cam,a=0,o=1.9,t.idle>1.2&&Math.abs(s.fs)>2&&(t.yaw=ri(t.yaw,s.heading+(s.fs<-1?Math.PI:0),2.6*n),t.pitch=Ol(t.pitch,-.2,2*n))):e.aiming&&(r=2.3,a=.75),t.dist=Ol(t.dist||r,r,1-Math.exp(-8*n));let l=Math.cos(t.pitch),c=Math.sin(t.yaw)*l,u=Math.sin(t.pitch),d=Math.cos(t.yaw)*l,f=h.playerPos(),p=f.x-Math.cos(t.yaw)*a,x=f.z+Math.sin(t.yaw)*a,M=f.y+o,g=t.dist;for(let C=.6;C<t.dist;C+=.35){let w=M-u*C;if(w<.3||lr(p-c*C,x-d*C)>w){g=Math.max(.5,C-.4);break}}let m=t.shake;t.shake=Math.max(0,m-n*1.6),i.position.set(p-c*g+we(-m,m),Math.max(.35,M-u*g+we(-m,m)),x-d*g+we(-m,m)),i.lookAt(p+c*20,M+u*20,x+d*20);let b=(e.aiming&&!s?44:62)+(s?Qe(Math.abs(s.fs)*.35,0,12):0);Math.abs(i.fov-b)>.1&&(i.fov=Ol(i.fov,b,1-Math.exp(-7*n)),i.updateProjectionMatrix())}var Gd=[1,3,7,13,22],Yh=0,ya=0,Zh=0;h.crime=n=>{if(h.cutscene||h.noCrime||h.player.dead)return;h.crimePts=Math.min(30,h.crimePts+n),h.unseen=0;let e=Gd.filter(t=>h.crimePts>=t).length;e>h.wanted&&(h.wanted=e,h.sfx.alarm())};h.setHeat=n=>{if(n<=0)return Zi();h.crimePts=Math.max(h.crimePts,Gd[n-1]),h.wanted=Math.max(h.wanted,n),h.unseen=0};h.copWeapon=()=>h.wanted<=1?"lathi":h.wanted===2?Math.random()<.5?"lathi":"revolver":h.wanted>=4&&Math.random()<.6?"rifle":"revolver";function Zi(){h.wanted=0,h.crimePts=0,h.unseen=0,ya=0;for(let n of h.peds)!n.dead&&n.faction==="police"&&!n.mission&&n.mode==="hostile"&&(n.mode="wander",n.aiming=!1,n.initCorner());for(let n of h.vehicles)n.cop&&n.ai==="chase"&&n.nearestTraffic()}function py(n){if(h.wanted<=0)return;let e=h.player,t=h.playerPos(),i=h.wanted,s=!1,r=0,a=0,o=!1;for(let l of h.peds){if(l.dead||l.faction!=="police"||l.mission||l.mode!=="hostile")continue;r++;let c=it(l.pos,t);c<80&&dn(l.pos.x,l.pos.z,t.x,t.z)&&(s=!0),c<(e.vehicle?3.6:1.95)&&(o=!0)}for(let l of h.vehicles)l.cop&&l.ai==="chase"&&!l.dead&&(a++,it(l.pos,t)<80&&dn(l.pos.x,l.pos.z,t.x,t.z)&&(s=!0));if(s?h.unseen=0:h.unseen+=n,h.unseen>9+i*4){Zi(),h.ui.toast("You lost the police.");return}a&&(Zh-=n,Zh<=0&&(Zh=.55,h.sfx.bell())),!h.cutscene&&(Yh-=n,Yh<=0&&(Yh=2.2,a<[0,0,1,2,3,4][i]?my(t,i):r<[0,2,3,4,5,6][i]&&!e.vehicle&&gy(t,i)),i<=2&&o&&(!e.vehicle||Math.abs(e.vehicle.fs)<1.5)?(ya+=n,ya>2&&h.playerDown("busted")):ya=Math.max(0,ya-n*.6))}function my(n,e){let t=Math.round((n.x+Tt)/gt),i=Math.round((n.z+Tt)/gt);for(let s=0;s<8;s++){let r=nt([[2,0],[-2,0],[0,2],[0,-2],[2,1],[-1,2],[1,-2],[-2,-1]]),a=t+r[0],o=i+r[1];if(a<0||a>Je||o<0||o>Je)continue;let l=De(a),c=Se(o);if(h.vehicles.some(f=>Math.hypot(f.pos.x-l,f.pos.z-c)<10))continue;let u=e>=5&&Math.random()<.6,d=new Xi(u?"armylorry":"police",l,c,Math.atan2(n.x-l,n.z-c),{ai:"chase",ambient:!0,occupants:u?4:2,occKind:u?"soldier":"police"});d.cop=!0;return}}function gy(n,e){for(let t=0;t<8;t++){let i=we(6.283),s=we(45,75),r=n.x+Math.sin(i)*s,a=n.z+Math.cos(i)*s;if(cr(r,a)||a>448||Math.abs(r)>460||a<-460||t<5&&dn(r,a,n.x,n.z))continue;let o=e>=5&&Math.random()<.5;new Pn(o?"soldier":"police",r,a,{mode:"hostile",weapon:o?"rifle":h.copWeapon()});return}}var Zl=0,va="";h.playerDown=n=>{let e=h.player;e.dead||(e.dead=!0,Zl=3.6,va=n,e.vehicle&&h.exitVehicle(!0),n==="busted"&&(e.model.rotation.x=0),h.ui.banner(n==="busted"?"ARRESTED":"KHATAM",n==="busted"?"The Raj has you.":"You are finished.",n==="busted"?"#6fa3ff":"#c9402f",3.4),h.sfx.fail(),h.onPlayerDown&&h.onPlayerDown(n))};function xy(n){let e=h.player;if(!e.dead||(va==="busted"&&(e.model.rotation.x=0),Zl-=n,Zl<.6&&h.ui.fade(1),Zl>0))return;let t=va==="busted"?ay:ry;for(let s=h.peds.length-1;s>=0;s--){let r=h.peds[s];!r.mission&&r.faction==="police"&&r.remove()}for(let s=h.vehicles.length-1;s>=0;s--)h.vehicles[s].cop&&h.vehicles[s].remove();Zi(),e.dead=!1,e.hp=e.maxHp,e.pos.set(t.x,0,t.z),e.model.rotation.set(0,0,0),e.god=3;let i=Math.floor(h.money*.1);va==="busted"&&(i+=Math.min(h.money-i,20),e.owned={fist:!0,lathi:e.owned.lathi},e.ammo={revolver:0,rifle:0,tommy:0,bomb:0},e.clip={revolver:0,rifle:0,tommy:0},e.cur="fist",ys(e.ch,"fist")),h.money-=i,h.time=(h.time+300)%1440,h.ui.fade(0),h.ui.toast(va==="busted"?`Bail and "fees": \u20B9${i}. The police kept your guns.`:`King Edward Hospital bill: \u20B9${i}.`)}var _y={money:"#3fae5a",ammo:"#b8b8c0",health:"#e0453a",item:"#ffd23f",pamphlet:"#f4f1e6"},yy=new rn(.42,.42,.42);h.addPickup=n=>{let e=new mt(yy,new _i({color:n.color||_y[n.type]}));n.type==="item"&&e.scale.setScalar(1.7),n.type==="pamphlet"&&e.scale.set(.9,1.2,.1),e.position.set(n.x,.8,n.z),h.scene.add(e);let t={...n,mesh:e,life:n.keep?1/0:70};return h.pickups.push(t),t};function ba(n){h.scene.remove(n.mesh);let e=h.pickups.indexOf(n);e>=0&&h.pickups.splice(e,1)}function vy(n){let e=h.player,t=h.playerPos(),i=e.vehicle?3.2:1.5;for(let s=h.pickups.length-1;s>=0;s--){let r=h.pickups[s];if(r.mesh.rotation.y+=n*2.4,r.mesh.position.y=.8+Math.sin(h.clock*3+s)*.12,r.life-=n,r.life<=0){ba(r);continue}if(!(e.dead||Math.hypot(r.x-t.x,r.z-t.z)>i+(r.type==="item"?2.2:0))){if(r.type==="money")h.money+=r.n,h.ui.toast(`+ \u20B9${r.n}`),h.sfx.cash();else if(r.type==="ammo")e.owned[r.weapon]||Yi(r.weapon,0),e.ammo[r.weapon]+=r.n,h.ui.toast(`${Zn[r.weapon].name} +${r.n}`),h.sfx.pickup();else if(r.type==="health")e.hp=Math.min(e.maxHp,e.hp+r.n),h.sfx.pickup();else if(r.type==="pamphlet"){h.save.pamphlets.push(r.id),h.money+=10,h.sfx.pickup();let a=h.save.pamphlets.length;h.ui.toast(a>=Jl.length?"All banned pamphlets found! The movement sends \u20B9500.":`Banned pamphlet ${a}/${Jl.length}  + \u20B910`),a>=Jl.length&&(h.money+=500)}else h.sfx.pickup();r.onPick&&r.onPick(),ba(r)}}for(let s=h.projectiles.length-1;s>=0;s--){let r=h.projectiles[s],a=r.mesh.position;r.vy-=16*n,a.x+=r.vx*n,a.y+=r.vy*n,a.z+=r.vz*n,r.life-=n,(a.y<.15||lr(a.x,a.z)>a.y||r.life<=0)&&(h.scene.remove(r.mesh),h.projectiles.splice(s,1),h.explode({x:a.x,z:a.z},8,170,!0))}}var My=new Tn(1,1,1,28,1,!0);h.addMarker=n=>{let e=new mt(My,new _i({color:n.color||"#ffd23f",transparent:!0,opacity:.38,side:An,depthWrite:!1}));e.position.set(n.x,(n.h||1.6)/2,n.z),e.scale.set(n.r||1.6,n.h||1.6,n.r||1.6),h.scene.add(e);let t={...n,mesh:e,remove(){h.scene.remove(e);let i=h.markers.indexOf(t);i>=0&&h.markers.splice(i,1)}};return h.markers.push(t),t};var Jl=[tt(7,1),tt(2,3,1),tt(0,6),tt(3,5,1),tt(6,4),tt(9,2,1),tt(11,5),tt(7,7,1),tt(4,9),tt(1,10,1),tt(10,9),tt(8,11,1),{x:De(4),z:512},{x:De(8),z:512},{x:De(9)+36,z:Se(4)+30}];function Vd(){for(let n of h.pickups.filter(e=>e.type==="pamphlet"))ba(n);Jl.forEach((n,e)=>{h.save.pamphlets.includes(e)||h.addPickup({type:"pamphlet",id:e,x:n.x,z:n.z,keep:!0})})}var Wd=[{...dr,type:"safe",name:"Your kholi (safehouse)",ch:"\u2302",color:"#7fd67f"},{...tt(3,11,-1),type:"gun",name:"Lala's Godown \u2014 arms",ch:"\u2694",color:"#ff9a5a"},{...tt(4,7,-1),type:"tailor",name:"Empire Tailors",ch:"\u2702",color:"#c9a0ff"},{...tt(9,5,-1),type:"tailor",name:"Civil Lines Outfitters",ch:"\u2702",color:"#c9a0ff"},{...tt(6,6,1),type:"dhaba",name:"Irani Chai & Dhaba",ch:"\u2615",color:"#ffd9a0"},{...tt(7,11,1),type:"dhaba",name:"Bunder Dhaba",ch:"\u2615",color:"#ffd9a0"},{...tt(1,5,1),type:"dhaba",name:"Mill Gate Dhaba",ch:"\u2615",color:"#ffd9a0"},{...Et(2,8),type:"garage",name:"Ustad Motor Garage",ch:"\u2699",color:"#9ad0ff",r:5},{...Et(9,2),type:"garage",name:"Cantonment Motor Works",ch:"\u2699",color:"#9ad0ff",r:5}];function by(){for(let n of Wd)h.addMarker({x:n.x,z:n.z,r:n.r||1.5,h:1.2,color:n.color}),h.blips.push({x:n.x,z:n.z,ch:n.ch,color:n.color,small:!0,name:n.name})}function Ln(n,e){return()=>{if(h.money<n){h.ui.toast("Not enough rupees."),h.sfx.click();return}h.money-=n,e(),h.sfx.cash()}}function Sy(n){let e=h.player,t=h.save.mission,i=[];return n.type==="safe"?[{label:"Save game",act:()=>{h.saveGame(),h.ui.toast("Game saved.")}},{label:"Sleep 8 hours (heal and save)",act:()=>{h.time=(h.time+480)%1440,e.hp=e.maxHp,h.saveGame(),h.ui.toast("You slept. Game saved."),h.ui.closeMenu()}}]:n.type==="dhaba"?[{label:"Cutting chai  (+25 health)",price:1,act:Ln(1,()=>{e.hp=Math.min(e.maxHp,e.hp+25)})},{label:"Full thali  (full health)",price:3,act:Ln(3,()=>{e.hp=e.maxHp})}]:n.type==="tailor"?[{label:"New clothes \u2014 the police will not know you",price:15,act:Ln(15,()=>{e.ch.P.body.material=In(nt(["#efe8d6","#c9b79a","#9aa886","#8aa0b0","#d9c49a","#b03a5a"])),Zi(),h.ui.closeMenu()})}]:n.type==="garage"?[{label:"Repair this vehicle",price:25,act:Ln(25,()=>{e.vehicle&&(e.vehicle.hp=e.vehicle.maxHp),h.ui.closeMenu()})}]:(e.owned.lathi||i.push({label:"Lathi",price:8,act:Ln(8,()=>Yi("lathi"))}),t>=4&&(e.owned.revolver||i.push({label:"Webley Revolver",price:120,act:Ln(120,()=>Yi("revolver",12))}),i.push({label:"Revolver rounds \xD7 12",price:10,act:Ln(10,()=>{e.ammo.revolver+=12})})),t>=7&&(e.owned.rifle||i.push({label:"Lee-Enfield Rifle",price:400,act:Ln(400,()=>Yi("rifle",10))}),i.push({label:"Rifle rounds \xD7 10",price:18,act:Ln(18,()=>{e.ammo.rifle+=10})})),t>=9&&(e.owned.tommy||i.push({label:"Thompson Gun",price:1200,act:Ln(1200,()=>Yi("tommy",60))}),i.push({label:"Thompson drum \xD7 50",price:60,act:Ln(60,()=>{e.ammo.tommy+=50})})),t>=6&&i.push({label:"Desi bombs \xD7 3",price:45,act:Ln(45,()=>Yi("bomb",3))}),i.length<2&&i.push({label:'"Come back when Bala Dada vouches for you."',act:()=>{}}),i)}function wy(){if(h.cutscene||h.player.dead)return;let n=h.player,e=h.playerPos();for(let t of Wd){let i=t.type==="garage";if(!(Math.hypot(t.x-e.x,t.z-e.z)>(t.r||1.5)+.6||i!==!!n.vehicle)){h.ui.prompt(`E \u2014 ${t.name}`),h.pressed.KeyE&&h.ui.menu(t.name,()=>Sy(t));return}}}var xt={on:!1,stage:0,pos:null,blip:null,mk:null,t:0,d:0};function Bd(n,e){let t=h.playerPos();for(let i=0;i<40;i++){let s=tt(Math.floor(we(0,12)),Math.floor(we(1,12)),nt([-1,1])),r=Math.hypot(s.x-t.x,s.z-t.z);if(r>n&&r<e&&!cr(s.x,s.z))return s}return tt(5,6)}function _a(n){if(xt.blip&&(h.blips.splice(h.blips.indexOf(xt.blip),1),xt.mk.remove(),xt.blip=null),xt.stage=n,!n){xt.on=!1,h.ui.objective("");return}xt.pos=n===1?Bd(60,220):Bd(200,520);let e={x:xt.pos.x,z:xt.pos.z-Math.sign(xt.pos.z-Se(Math.round((xt.pos.z+Tt)/gt)))*4};xt.pos=e,xt.t=0,xt.d=it(e,h.playerPos()),xt.blip={x:e.x,z:e.z,ch:n===1?"\u263B":"\u2691",color:"#7fd6ff"},h.blips.push(xt.blip),xt.mk=h.addMarker({x:e.x,z:e.z,r:5,h:1.4,color:"#7fd6ff"}),h.ui.objective(n===1?"SAWARI: pick up the passenger":`SAWARI: drive the passenger to ${kh[Wi(e.x,e.z)]}`)}function Ty(n){let e=h.player,t=e.vehicle,i=t&&["sedan","tonga","roadster","limo"].includes(t.type);if(h.missionActive()){xt.on&&_a(0);return}if(!xt.on){i&&h.pressed.KeyT&&(xt.on=!0,_a(1),h.ui.toast("Sawari job started. Press T to stop."));return}if(!i||h.pressed.KeyT||e.dead){_a(0),h.ui.toast("Sawari job over.");return}if(xt.t+=n,it(xt.pos,t.pos)<6.5&&Math.abs(t.fs)<2.5)if(xt.stage===1)_a(2);else{let s=Math.max(2,Math.round(xt.d/28+Math.max(0,6-xt.t/(xt.d/9))*1.5));h.money+=s,h.ui.toast(`Fare paid: \u20B9${s}`),h.sfx.cash(),_a(1)}}var mn,Ql,fr,zd="",Ey=new ze("#0d1428"),Ay=new ze("#b4cddb"),Ry=new ze("#e9a366"),Cy=new ze("#6f7f8c"),Kl=new ze;function Xd(){Ql=new Yr(14674160,9075292,1.4),h.scene.add(Ql),mn=new jr(16773328,2.4),mn.castShadow=!0,mn.shadow.mapSize.set(2048,2048);let n=mn.shadow.camera;n.left=n.bottom=-75,n.right=n.top=75,n.near=10,n.far=420,mn.shadow.bias=-6e-4,mn.shadow.normalBias=.5,h.scene.add(mn,mn.target),fr=new Jr(16769704,0,60,.5,.6,1.2),h.scene.add(fr,fr.target),h.scene.fog=new Ur(11849179,90,620),h.scene.background=Kl}function Iy(n){h.time=(h.time+n)%1440;let e=h.time/1440*6.2832-1.5708,t=Math.sin(e),i=Qe((t+.12)/.4,0,1);h.night=1-i,Kl.copy(Ey).lerp(Ay,i).lerp(Ry,4*i*(1-i)*.75),h.rain&&Kl.lerp(Cy,.6*i+.1),h.scene.fog.color.copy(Kl),h.scene.fog.far=h.rain?330:620,Ql.intensity=.42+i*1.1,Ql.color.setRGB(.55+i*.35,.62+i*.3,.9),mn.intensity=(i>.02?i*2.5:.35)*(h.rain?.55:1),mn.color.setRGB(1,i>.02?.82+i*.14:.85,i>.02?.62+i*.25:1.2);let s=t>-.12,r=Math.cos(e)*(s?1:-1),a=Math.max(.28,Math.abs(t)),o=h.playerPos();mn.target.position.set(o.x,0,o.z),mn.position.set(o.x+r*150,a*190,o.z+70);let l=h.player.vehicle,c=l?l.heading:h.player.heading,u=Math.sin(c),d=Math.cos(c);fr.intensity=h.night>.4?(l?900:120)*h.night:0,fr.position.set(o.x+u*(l?1.5:.2),l?1.3:2.4,o.z+d*(l?1.5:.2)),fr.target.position.set(o.x+u*16,0,o.z+d*16);let f=Wi(o.x,o.z);f!==zd&&(zd=f,h.ui.district(kh[f]))}function qd(n){dy(n),py(n),xy(n),vy(n),wy(),Ty(n),Iy(n),cy(n);let e=h.player.vehicle;h.sfx.engine(e?Math.abs(e.fs):0,!!e&&!e.dead,e&&e.type==="tonga")}var ql=16,Yl=0,Jh=5;function Yd(n){if(ql+=(n*1e3-ql)*.05,Jh-=n,Jh>0||ql<36||Yl>=3)return;Yl++,Jh=4,ql=20;let e=h.renderer;Yl===1?e.setPixelRatio(1):Yl===2?(mn.castShadow=!1,e.shadowMap.autoUpdate=!1):(e.setPixelRatio(.7),h.camera.far=700,h.camera.updateProjectionMatrix())}var Jd=n=>document.getElementById(n),Py=`<b>W A S D</b> move / drive &nbsp; <b>Mouse</b> look &nbsp; <b>Shift</b> sprint &nbsp; <b>Space</b> jump / handbrake<br>
<b>Left click</b> attack / shoot &nbsp; <b>Right click</b> aim &nbsp; <b>1\u20136</b> or wheel: weapons &nbsp; <b>R</b> reload<br>
<b>F</b> enter / leave vehicle &nbsp; <b>E</b> use &nbsp; <b>H</b> horn &nbsp; <b>Q</b> radio &nbsp; <b>T</b> sawari (fare) job<br>
<b>M</b> map &nbsp; <b>Y</b> retry mission &nbsp; <b>Enter</b> skip talk &nbsp; <b>P</b> / <b>Esc</b> pause`,Pe={},Kd,nn=null,wa=!1,Jn=null,jh=!1,Ta="",pr=[],ec=0,tc=0,nc=0,ic=0,Qh=null,Sa=!1,Zd=null;function $d(){for(let n of["hud","obj","timer","meter","tip","clock","money","heat","weapon","mini","hp","vhp","toasts","veh","district","prompt","sub","banner","cross","bars","hurt","fade","card","menu","map","pause","title","loading"])Pe[n]=Jd(n);Kd=Pe.mini.getContext("2d"),document.querySelectorAll(".keys").forEach(n=>n.innerHTML=Py),Pe.menu.querySelector("ol").addEventListener("click",n=>{let e=n.target.closest("li");e&&Jn&&jd(+e.dataset.i)})}function jd(n){let e=Jn.items[n];e&&(e.act(),Jn&&Qd())}function Qd(){Jn.items=Jn.fn(),Pe.menu.querySelector("h2").textContent=Jn.title,Pe.menu.querySelector("ol").innerHTML=Jn.items.map((n,e)=>`<li data-i="${e}"><b>${e+1}</b><span>${n.label}</span><i>${n.price?"\u20B9"+n.price:""}</i></li>`).join(""),Pe.menu.querySelector(".cash").textContent=`You have \u20B9${h.money}`}Object.assign(h.ui,{hurt(){ic=.5},toast(n){let e=document.createElement("div");e.textContent=n,Pe.toasts.appendChild(e),pr.push({d:e,t:4.5}),pr.length>5&&pr.shift().d.remove()},banner(n,e,t="#ffcf3f",i=4){Pe.banner.style.display="block";let s=Pe.banner.firstElementChild;s.textContent=n,s.style.color=t,Pe.banner.lastElementChild.textContent=e||"",ec=i},fade(n){Pe.fade.style.opacity=n},prompt(n){Ta=n},objective(n){Pe.obj.textContent=n||""},district(n){Pe.district.textContent=n,Pe.district.style.opacity=1,nc=3.5},tip(n){Pe.tip.innerHTML=n,Pe.tip.style.display=n?"block":"none",tc=11},timer(n){Qh=n,n===null&&(Pe.timer.textContent="")},meter(n,e){Pe.meter.style.display=n?"block":"none",n&&(Pe.meter.querySelector("b").textContent=n,Pe.meter.querySelector("u").style.width=Math.round(Math.max(0,Math.min(1,e))*100)+"%")},dialog(n,e=!1){nn={lines:n,i:0,t:0,passive:e},ep()},dialogActive:()=>!!nn&&!nn.passive,clearDialog(){nn=null,Pe.sub.style.display="none"},card(n,e){wa=!0,Pe.card.style.display="flex",Pe.card.querySelector("h2").textContent=n,Pe.card.querySelector("p").textContent=e},cardActive:()=>wa,menu(n,e){Jn={title:n,fn:e},jh=!0,h.menuOpen=!0,Pe.menu.style.display="flex",Qd()},closeMenu(){Jn=null,h.menuOpen=!1,Pe.menu.style.display="none"},showTitle(n){Pe.title.style.display="flex",Pe.hud.style.display="none",Jd("continue").style.display=n?"":"none",Pe.loading.style.display="none"},hideTitle(){Pe.title.style.display="none",Pe.hud.style.display="block"},pause(n){Pe.pause.style.display=n?"flex":"none"},mapOpen:()=>Sa});function ep(){let n=nn.lines[nn.i];Pe.sub.style.display="block",Pe.sub.innerHTML=`<b>${n[0]}</b>${n[1]}${nn.passive?"":"<small>ENTER \u25B8</small>"}`,nn.t=Math.max(2.4,n[1].length*.062)}var tp=n=>n.ent?n.ent.pos:n;function Ly(){let n=Kd,e=h.playerPos(),t=.82,i=95,s=h.cam.yaw;n.save(),n.clearRect(0,0,190,190),n.beginPath(),n.arc(i,i,i,0,6.283),n.clip(),n.translate(i,i),n.rotate(Math.PI+s),n.scale(t,t),n.translate(-e.x,-e.z),n.drawImage(xs,-550,-550),n.restore();let r=Math.cos(Math.PI+s),a=Math.sin(Math.PI+s);n.textAlign="center",n.textBaseline="middle";for(let u of h.blips){let d=tp(u),f=(d.x-e.x)*t,p=(d.z-e.z)*t,x=f*r-p*a,M=f*a+p*r,g=Math.hypot(x,M);if(g>i-9){if(u.small)continue;x*=(i-9)/g,M*=(i-9)/g}n.font=`bold ${u.small?13:17}px Georgia`,n.lineWidth=3,n.strokeStyle="#000",n.strokeText(u.ch,i+x,i+M),n.fillStyle=u.color,n.fillText(u.ch,i+x,i+M)}let o=(h.player.vehicle?h.player.vehicle.heading:h.player.heading)-s;n.save(),n.translate(i,i),n.rotate(-o),n.beginPath(),n.moveTo(0,-8),n.lineTo(6,7),n.lineTo(0,3),n.lineTo(-6,7),n.closePath(),n.fillStyle="#fff",n.strokeStyle="#000",n.lineWidth=2,n.stroke(),n.fill(),n.restore(),n.fillStyle="#fff",n.font="bold 11px Georgia";let l=i+(0*r- -86*a),c=i+(0*a+-86*r);n.strokeText("N",l,c),n.fillText("N",l,c)}function Dy(){let n=Pe.map.querySelector("canvas"),e=n.getContext("2d"),t=900/1100,i=h.playerPos();e.drawImage(xs,0,0,900,900),e.textAlign="center",e.textBaseline="middle";for(let r of h.blips){let a=tp(r),o=(a.x+550)*t,l=(a.z+550)*t;e.font=`bold ${r.small?17:24}px Georgia`,e.lineWidth=4,e.strokeStyle="#000",e.strokeText(r.ch,o,l),e.fillStyle=r.color,e.fillText(r.ch,o,l)}let s=h.player.vehicle?h.player.vehicle.heading:h.player.heading;e.save(),e.translate((i.x+550)*t,(i.z+550)*t),e.rotate(Math.PI-s),e.beginPath(),e.moveTo(0,-12),e.lineTo(9,10),e.lineTo(0,5),e.lineTo(-9,10),e.closePath(),e.fillStyle="#fff",e.strokeStyle="#000",e.lineWidth=3,e.stroke(),e.fill(),e.restore()}function np(){Ta=""}function ip(n,e){let t=h.player,i=h.pressed;if(wa&&(i.Enter||i.Space||h.mouse.lp)&&(wa=!1,Pe.card.style.display="none"),Jn){if(!jh&&(i.KeyE||i.Escape))h.ui.closeMenu();else for(let l=0;l<9;l++)i["Digit"+(l+1)]&&jd(l);jh=!1}if(i.KeyM&&h.started&&!Jn&&!wa&&(Sa=!Sa,Pe.map.style.display=Sa?"flex":"none",Sa&&Dy()),nn&&(nn.t-=e,(nn.t<=0||!nn.passive&&e>0&&(i.Enter||h.mouse.lp))&&(nn.i++,nn.i>=nn.lines.length?h.ui.clearDialog():ep())),!h.started)return;Pe.money.textContent="\u20B9 "+h.money.toLocaleString("en-IN");let s=Math.floor(h.time/60),r=Math.floor(h.time%60);Pe.clock.textContent=`${String(s).padStart(2,"0")}:${String(r).padStart(2,"0")}`,Pe.heat.innerHTML="<b>"+"\u2605".repeat(h.wanted)+"</b>"+"\u2605".repeat(5-h.wanted),Pe.heat.className=h.wanted&&h.unseen>2?"flash":"";let a=Zn[t.cur];Pe.weapon.innerHTML=`${a.name}${a.clip?` &nbsp;<b>${t.reload>0?"\xB7\xB7":t.clip[t.cur]}</b> / ${t.ammo[t.cur]}`:a.thrown?` &nbsp;<b>${t.ammo.bomb}</b>`:""}`,Pe.hp.firstElementChild.style.width=Math.max(0,t.hp/t.maxHp*100)+"%";let o=t.vehicle;if(Pe.vhp.style.display=o?"block":"none",o&&(Pe.vhp.firstElementChild.style.width=Math.max(0,o.hp/o.maxHp*100)+"%"),o!==Zd&&(Zd=o,o&&(Pe.veh.textContent=o.spec.name,Pe.veh.style.opacity=1,setTimeout(()=>Pe.veh.style.opacity=0,3e3))),Pe.cross.style.display=Zn[t.cur].clip&&!h.cutscene?"block":"none",Pe.bars.className=h.cutscene?"on":"",Pe.prompt.style.display=Ta?"block":"none",Ta&&(Pe.prompt.textContent=Ta),Qh!==null){let l=Math.max(0,Qh);Pe.timer.textContent=`${Math.floor(l/60)}:${String(Math.floor(l%60)).padStart(2,"0")}`,Pe.timer.style.color=l<20?"#ff6a5a":"#fff"}ec>0&&(ec-=n,ec<=0&&(Pe.banner.style.display="none")),tc>0&&(tc-=n,tc<=0&&(Pe.tip.style.display="none")),nc>0&&(nc-=n,nc<=0&&(Pe.district.style.opacity=0)),ic=Math.max(0,ic-n),Pe.hurt.style.opacity=Math.min(1,ic*2+(t.hp<30?.5:0));for(let l=pr.length-1;l>=0;l--){let c=pr[l];c.t-=n,c.t<.6&&(c.d.style.opacity=0),c.t<=0&&(c.d.remove(),pr.splice(l,1))}Ly()}var rc=class extends Error{},Fe={def:null,idx:-1,failing:null,waiters:[],watchers:[],ents:[],blips:[],markers:[],pickups:[],targets:[],timer:null},$i=null,Ea=0,Ki=null;h.missionActive=()=>!!Fe.def;var Ji=n=>new Promise((e,t)=>Fe.waiters.push({pred:n,res:e,rej:t}));function ac(n){if(!Fe.def||Fe.failing)return;Fe.failing=n;let e=Fe.waiters;Fe.waiters=[];for(let t of e)t.rej(new rc(n))}h.onPlayerDown=n=>ac(n==="busted"?"You were arrested.":"You died.");var mr=()=>h.playerPos(),xn={until:Ji,wait:n=>{let e=h.clock+n;return Ji(()=>h.clock>=e)},async talk(n){h.cutscene=!0,h.ui.dialog(n),await Ji(()=>!h.ui.dialogActive()),h.cutscene=!1},chat:n=>h.ui.dialog(n,!0),async card(n,e){h.cutscene=!0,h.ui.card(n,e),await Ji(()=>!h.ui.cardActive()),h.cutscene=!1},obj:n=>h.ui.objective(n),tip:n=>h.ui.tip(n),blip(n,e="\u25CF",t="#ffd23f"){let i=n.pos?{ent:n,ch:e,color:t}:{x:n.x,z:n.z,ch:e,color:t};return h.blips.push(i),Fe.blips.push(i),i},unblip(n){let e=h.blips.indexOf(n);e>=0&&h.blips.splice(e,1),e=Fe.blips.indexOf(n),e>=0&&Fe.blips.splice(e,1)},async goto(n,e=5,t={}){let i=h.addMarker({x:n.x,z:n.z,r:e,h:1.8});Fe.markers.push(i);let s=xn.blip(n,t.ch||"\u25CF");await Ji(()=>{let r=h.player;return r.dead||it(mr(),n)>e||t.veh&&r.vehicle!==t.veh||t.anyVeh&&!r.vehicle||t.foot&&r.vehicle?!1:!(t.stop&&h.playerSpeed()>3)}),i.remove(),xn.unblip(s),h.sfx.pickup()},async race(n,e=12){for(let t=0;t<n.length;t++)xn.obj(`Checkpoint ${t+1} of ${n.length}`),await xn.goto(n[t],e,{ch:"\u25CE"})},ped(n,e,t,i={}){let s=new Pn(n,e,t,{mission:!0,mode:"stand",...i});return Fe.ents.push(s),s},veh(n,e,t,i,s={}){let r=new Xi(n,e,t,i,{mission:!0,...s});return Fe.ents.push(r),r},async dead(n,e="\u2716"){let t=n.map(i=>xn.blip(i,e,"#ff5a4a"));await Ji(()=>{for(let i=0;i<n.length;i++)n[i].dead&&t[i]&&(xn.unblip(t[i]),t[i]=null);return n.every(i=>i.dead)})},async enter(n){let e=xn.blip(n,"\u25A3","#7fd6ff");await Ji(()=>h.player.vehicle===n),xn.unblip(e)},timer(n){Fe.timer=n},stopTimer(){Fe.timer=null,h.ui.timer(null)},failIf(n,e){let t={pred:n,reason:e};return Fe.watchers.push(t),t},unwatch(n){let e=Fe.watchers.indexOf(n);e>=0&&Fe.watchers.splice(e,1)},setTime(n){h.time=n*60},rain(n){h.rain=n},give:Yi,heat:n=>h.setHeat(n),async collect(n,e,t){let i=n.length;for(let s of n){let r=xn.blip(s,e,"#ffd23f");Fe.pickups.push(h.addPickup({type:"item",x:s.x,z:s.z,keep:!0,onPick:()=>{i--,xn.unblip(r),t&&h.ui.toast(`${t} ${n.length-i}/${n.length}`)}}))}await Ji(()=>i===0)},target(n,e){let t=new hn;for(let[s,r,a,o]of[[-1.1,.7,-.8,1.4],[.5,.7,-.9,1.4],[-.4,.7,.8,1.4],[1.2,.6,.7,1.2],[-.3,2,-.4,1.3],[.7,1.9,.3,1.1]]){let l=new mt(new rn(o,o,o),In(r>1?"#9b7a4e":"#8a6a42"));l.position.set(s,r,a),l.rotation.y=we(.5),l.castShadow=!0,t.add(l)}t.position.set(n,0,e),h.scene.add(t);let i={pos:{x:n,z:e},r:2.6,hp:200,dead:!1,mesh:t,damage(s){this.hp-=s,this.hp<=0&&!this.dead&&(this.dead=!0,h.fx.boom(this.pos,5),h.sfx.boom(this.pos),t.scale.y=.35,t.traverse(r=>{r.material&&(r.material=In("#1b1815"))}))}};return h.targets.push(i),Fe.targets.push(i),i}};function eu(){h.cutscene=!1,h.noCrime=!1,h.rain=!1,h.ui.clearDialog(),xn.stopTimer(),h.ui.meter(null),h.ui.objective(""),h.ui.tip("");for(let n of[...Fe.blips])xn.unblip(n);for(let n of Fe.markers)n.remove();for(let n of Fe.pickups)h.pickups.includes(n)&&ba(n);for(let n of Fe.targets){h.scene.remove(n.mesh);let e=h.targets.indexOf(n);e>=0&&h.targets.splice(e,1)}for(let n of Fe.ents)n.mission=!1,n instanceof Pn?(n.guard=!1,n.invulnerable=!1,!n.dead&&n.mode!=="hostile"&&(n.riding=!1,n.model.visible=!0,n.mode="wander",n.initCorner())):(n.ambient=!0,n.locked=!1,n.minHp=0,n.ai==="route"&&(n.ai=null,n.driver=!1));Fe.def=null,Fe.waiters=[],Fe.watchers=[],Fe.ents=[],Fe.markers=[],Fe.pickups=[],Fe.targets=[],Fe.blips=[],Ea=4}async function nu(n){let e=gr[n];Fe.def=e,Fe.idx=n,Fe.failing=null,iu(),h.ui.banner(e.title,e.sub,"#ffcf3f",3.6);try{await e.run(xn),h.money+=e.reward,h.save.mission=Math.max(h.save.mission,n+1),h.ui.banner("MISSION PASSED",`+ \u20B9${e.reward}`,"#9be08a",5),h.sfx.pass(),eu(),h.saveGame(),e.unlock&&h.ui.toast(e.unlock)}catch(t){if(t instanceof rc||console.error(t),t.message==="Left."){eu();return}h.player.dead?h.ui.toast("Mission failed: "+t.message):(h.ui.banner("MISSION FAILED",t.message,"#c9402f",5),h.sfx.fail()),eu(),Ki={idx:n,t:25}}}function iu(){if(!$i)return;$i.mk.remove();let n=h.blips.indexOf($i.blip);n>=0&&h.blips.splice(n,1),$i=null}function Ny(){iu();let n=gr[h.save.mission];n&&($i={def:n,mk:h.addMarker({x:n.at.x,z:n.at.z,r:1.7,h:2.2,color:"#ffcf3f"}),blip:{x:n.at.x,z:n.at.z,ch:n.ch,color:"#ffcf3f",name:n.title}},h.blips.push($i.blip))}function sp(){Ki=null,Fe.def&&ac("Left."),iu(),Ea=.1}function su(n){return h.save.mission=n,nu(n)}function ru(n){if(!Fe.def){if(Ki&&!h.player.dead&&!h.menuOpen){if(Ki.t-=n,h.ui.prompt(h.touch?"USE \u2014 retry the mission":"Y \u2014 retry the mission"),h.pressed.KeyY||h.touch&&h.pressed.KeyE){let e=gr[Ki.idx],t=h.player;Ki=null,t.vehicle&&h.exitVehicle(!0),Zi(),t.hp=t.maxHp,t.pos.set(e.at.x,0,e.at.z+1.5),nu(h.save.mission=Math.min(h.save.mission,gr.indexOf(e)));return}Ki.t<=0&&(Ki=null)}if(Ea>0){Ea-=n,Ea<=0&&Ny();return}if(!$i||h.player.dead||h.player.vehicle||h.menuOpen)return;it(h.player.pos,$i.def.at)<2.1&&(h.wanted>0?h.ui.prompt("Lose the police first"):nu(h.save.mission));return}if(Fe.timer!==null&&(Fe.timer-=n,h.ui.timer(Fe.timer),Fe.timer<=0))return ac("Out of time.");for(let e of Fe.watchers)if(e.pred())return ac(e.reason);for(let e=Fe.waiters.length-1;e>=0;e--){let t=Fe.waiters[e];if(t&&(t.pred()&&(Fe.waiters.splice(Fe.waiters.indexOf(t),1),t.res()),Fe.failing))return}}var tu=tt(5,1,-1),Ei=tt(4,4,1),Kn=tt(5,11,1),bs=tt(1,7,-1),Dn=tt(10,7,-1),Vt={x:De(6)+46,z:Se(9)-8.2},gn={x:De(5)+36,z:Se(7)+36},Ss=Math.PI/2,sc=-Math.PI/2,Nn=(n,e,t,i={})=>t.map(([s,r,a])=>n.ped(e,s,r,{...i,...a!==void 0?{weapon:a}:{}})),gr=[{title:"GHAR WAPSI",sub:"Homecoming",ch:"I",at:tu,reward:25,unlock:"Safehouse unlocked: save and sleep at your kholi (\u2302).",async run(n){n.setTime(8);let e=n.ped("imran",tu.x+2.5,tu.z+.6,{name:"Imran"});e.face=h.player.pos,await n.card("SURYAPUR \xB7 1940",`The Empire is at war in Europe.
Here rice is rationed, the mills run day and night,
and every man is selling something.

Arjun Rane comes home after two years in jail
for a riot he did not start.`),await n.talk([["Imran","Arjun bhai! Two years inside and you still walk like you own the platform."],["Arjun","They took two years, Imran. Not my legs."],["Imran","Come. I borrowed a lorry. Do not ask from whom."]]);let t=n.veh("lorry",De(5)+54,Se(1)-5.1,Ss),i=n.failIf(()=>t.dead,"The lorry was destroyed.");e.mode="follow",e.face=null,n.obj("Get in the lorry"),n.tip("<b>F</b> \u2014 enter or leave a vehicle<br><b>W A S D</b> \u2014 drive &nbsp; <b>Space</b> \u2014 handbrake<br><b>Mouse</b> \u2014 look around"),await n.enter(t),n.obj("Drive home to your chawl in Girangaon"),n.tip("Follow the <b>\u25CF</b> on the round map.<br><b>M</b> opens the full map. Keep left \u2014 this is the Raj."),n.chat([["Imran","City has changed. Black market in everything \u2014 sugar, kerosene, even cloth."],["Imran","And the moneylender Girdhari has been at your Aai's door every week."]]);let s=Et(4,4);await n.goto(s,8,{veh:t,stop:!0}),n.unwatch(i),n.obj("Get out of the lorry"),await n.until(()=>!h.player.vehicle),await n.talk([["Imran","There. Girdhari's collectors, right on time."],["Arjun","Then they can collect from me."]]);let r=Nn(n,"thug",[[s.x+13,s.z-8.2],[s.x+16,s.z-6.5]],{mode:"hostile",hp:70});n.obj("Beat Girdhari's men"),n.tip("<b>Left click</b> \u2014 punch<br><b>Shift</b> \u2014 sprint &nbsp; <b>Space</b> \u2014 jump"),await n.dead(r),await n.talk([["Imran","Ha! Jail food did you good."],["Arjun","I need work, Imran. Real money. Aai's debt will not pay itself."],["Imran","Then come see me tomorrow. I know a man at the docks."]])}},{title:"DOCK WAGES",sub:"Bunder Docks",ch:"I",at:Ei,reward:150,unlock:"Lala's Godown (\u2694) at the docks now sells to you.",async run(n){let e=n.ped("imran",Ei.x+1.6,Ei.z+1.2);e.face=h.player.pos,await n.talk([["Imran","Honest work pays four annas a day. Bala Dada pays in rupees."],["Arjun","Bala. The dock boss."],["Imran","He runs every coolie on the Bunder. Say Imran sent you. And do not stare at his turban."]]);let t=n.ped("bala",Kn.x+1.6,Kn.z+1.4);t.face=Kn,n.obj("Meet Bala Dada at Bunder Docks"),n.tip("Take any vehicle with <b>F</b>. Stealing one in front of the police earns stars."),await n.goto(Kn,3,{foot:!0,ch:"B"}),await n.talk([["Bala","So you are the one who did two years and gave no names. I like a quiet man."],["Bala","A lorry of Manchester cloth sits on the quay under Company guard. I want it in my godown in Mill Lands."],["Bala","Take this lathi. The guards carry the same."]]),n.give("lathi");let i={x:De(7)+36,z:Se(12)+3},s=n.veh("lorry",i.x,i.z,sc);Nn(n,"guard",[[i.x-7,Se(12)+9],[i.x+8,Se(12)+9],[i.x+2,Se(12)-8]],{weapon:"lathi",guard:!0,alertR:15}),n.failIf(()=>s.dead,"The lorry was destroyed."),n.obj("Steal the cloth lorry from the quay"),await n.enter(s),n.heat(2),n.obj("Drive the lorry to Bala's godown in Mill Lands"),n.chat([["Arjun","Company guards and a police whistle. Welcome home."]]),await n.goto(Et(2,6),8,{veh:s,stop:!0}),h.wanted>0&&(n.obj("Lose the police before you unload"),n.tip("Break their line of sight until the stars blink out \u2014 or buy new clothes at a tailor (\u2702)."),await n.until(()=>h.wanted===0)),await n.talk([["Bala","Not a bolt of cloth missing. Imran did not lie about you."],["Bala","Come to the docks again. There is always work for a man who does not ask questions."]])}},{title:"HAFTA",sub:"Protection money",ch:"B",at:Kn,reward:200,async run(n){let e=n.ped("bala",Kn.x+1.6,Kn.z+1.4);e.face=h.player.pos,await n.talk([["Bala","The Kaala Paani boys are taking hafta from my stalls in Purana Bazaar. My stalls."],["Arjun","How many?"],["Bala","Enough to make it interesting. Their leader Kaliya comes at noon. Break bones, not stalls."]]),n.give("lathi"),n.obj("Go to the chowk in Purana Bazaar"),await n.goto(gn,17);let t=Nn(n,"thug",[[gn.x+12,gn.z+4,"lathi"],[gn.x-11,gn.z+7],[gn.x+5,gn.z-13,"lathi"],[gn.x-7,gn.z-12]],{mode:"hostile"});n.obj("Break the Kaala Paani gang"),n.tip("<b>1\u20136</b> or mouse wheel \u2014 change weapon. The lathi hits hard and far."),await n.dead(t);let i=n.veh("sedan",gn.x,Se(7)+3,sc,{color:"#1b1b1f"}),s=Nn(n,"thug",[[gn.x-3,Se(7)+8.5,"lathi"],[gn.x+3,Se(7)+8.5,"lathi"]],{mode:"hostile"}),r=n.ped("thug",gn.x,Se(7)+9.5,{mode:"hostile",hp:240,weapon:"lathi",name:"Kaliya"});n.chat([["Kaliya","Who is this dog of Bala's? Hold him!"]]),n.obj("Finish Kaliya and his men"),await n.dead([...s,r]),await n.talk([["Arjun","Tell your gang the chowk has a new landlord."],["Arjun","Bala will hear of this by evening. So, I think, will bigger men."]])}},{title:"RATION RUN",sub:"War is good for business",ch:"S",at:bs,reward:350,async run(n){let e=n.ped("seth",bs.x+1.6,bs.z-1.2);e.face=h.player.pos,await n.talk([["Seth Dhanraj","So this is Bala's new bull. Arjun Rane. I remember the name from a strike at my mill."],["Arjun","I remember the mill."],["Seth Dhanraj","The past is a bad investment. War is God's gift to a trader \u2014 sugar and kerosene are worth more than silver."],["Seth Dhanraj","Five of my crates are hidden around the city. The ration inspectors make their rounds soon. Bring them to my godown first."]]);let t=n.veh("sedan",bs.x+10,Se(7)-5.1,Ss);n.obj("Collect the five black-market crates"),n.tip("The crates sit in the middle of the road. Drive through them."),n.timer(270),await n.collect([Et(3,5),Et(6,3),Et(9,6),Et(7,9),Et(4,10)],"\u25C6","Crate"),n.obj("Deliver the crates to Seth's godown at the docks"),await n.goto(Et(4,11),8,{stop:!0}),n.stopTimer(),await n.talk([["Arjun","Five crates. A week's sugar for the whole of Girangaon, sitting in one godown."],["Arjun","And the Seth will sell it back to them at ten times the price."]])}},{title:"THE INSPECTOR'S SHADOW",sub:"Follow, do not be seen",ch:"S",at:bs,reward:400,unlock:"Revolver and rounds now sold at Lala's Godown (\u2694).",async run(n){let e=n.ped("seth",bs.x+1.6,bs.z-1.2);e.face=h.player.pos,await n.talk([["Seth Dhanraj","Inspector Harold Pike. I pay him well. I wish to know who else does."],["Seth Dhanraj","He leaves Police Headquarters at this hour, every week. Follow his car. Do not let him see you."],["Seth Dhanraj","Take this Webley. A precaution only."]]),n.give("revolver",24),n.obj("Take a vehicle and wait near Police Headquarters in the Fort"),n.tip("<b>Right click</b> \u2014 aim &nbsp; <b>Left click</b> \u2014 fire &nbsp; <b>R</b> \u2014 reload"),await n.goto(Et(7,9),9,{anyVeh:!0,stop:!0});let t=n.veh("police",De(8)+30,Se(9)-3,Ss,{locked:!0,hp:400,minHp:150});await n.talk([["Arjun","There. The Inspector's car."]]),t.setRoute(xa([[8,9],[9,9],[9,6],[11,6],[11,4],[10,4]]).slice(1),10),n.obj("Tail Inspector Pike \u2014 not too close, not too far");let i=n.blip(t,"P","#6fa3ff"),s=0,r=n.failIf(()=>it(mr(),t.pos)>150,"You lost the Inspector."),a=n.failIf(()=>s>=1,"Pike spotted you.");await n.until(()=>(s=Qe(s+(it(mr(),t.pos)<17?.42:-.18)*h.dt,0,1),h.ui.meter("SUSPICION",s),t.arrived)),n.unwatch(r),n.unwatch(a),n.unblip(i),h.ui.meter(null);let o={x:t.pos.x,z:t.pos.z},l=n.ped("pike",o.x-2,o.z+5,{weapon:null});l.invulnerable=!0;let c=n.ped("munim",o.x-2,o.z+7.5);l.face=c.pos,c.face=l.pos;let u=Nn(n,"guard",[[o.x-9,o.z+8],[o.x+5,o.z+8],[o.x-3,o.z+11]]);await n.talk([["Munim","The Seth's envelope, Inspector sahib. And the list of union names from his mills."],["Pike","Tell Bhatia the strike leaders will be in my lock-up by Friday. Same arrangement as the Rane boy."],["Arjun","...The Seth's own clerk. He pays Pike himself \u2014 so why send me to watch?"],["Munim","Kaun hai udhar?! Guards!"]]),l.remove(),c.flee(h.player.pos,20),t.setRoute(xa([[10,4],[9,4],[9,0]]),16);for(let d of u)d.mode="hostile";n.obj("Kill Seth's guards or get away"),await n.until(()=>u.every(d=>d.dead)||it(mr(),o)>170),await n.talk([["Arjun",'"Same arrangement as the Rane boy." The Seth was testing whether I would talk.'],["Arjun","So I say nothing. For now."]])}},{title:"NIGHT MAIL",sub:"Suryapur Junction",ch:"B",at:Kn,reward:800,unlock:"Desi bombs now sold at Lala's Godown (\u2694).",async run(n){let e=n.ped("bala",Kn.x+1.6,Kn.z+1.4);e.face=h.player.pos,await n.talk([["Bala","The Night Mail carries the Army payroll. Tonight the strongbox waits in the goods yard at the Junction."],["Arjun","Guarded."],["Bala","By men with rifles and no wish to die for the King. Bring me the box and a fifth is yours."]]),n.setTime(23),n.rain(!0),n.give("revolver",30),n.obj("Go to the goods yard at Suryapur Junction"),await n.goto(Et(6,2),10),Nn(n,"guard",[[48,-342,"rifle"],[60,-330],[46,-312],[61,-299,"rifle"],[-24,-326],[36,-297]],{guard:!0,alertR:26,acc:.8}),n.obj("Take the payroll strongbox from the yard"),n.tip("Use the sheds and crates as cover. Dead guards drop ammunition."),await n.collect([{x:50,z:-324}],"\u25C6"),n.heat(3),n.obj("Lose the police"),n.chat([["Arjun","Every whistle in the city. Time to disappear."]]),await n.until(()=>h.wanted===0),n.obj("Bring the strongbox to Bala Dada"),await n.goto(Kn,3,{foot:!0,ch:"B"}),await n.talk([["Bala","Ha! The King pays my coolies this month."],["Bala","Careful, Arjun. The Seth asks about you. And a schoolteacher in the bazaar asks too \u2014 the kind with ink on her fingers."]])}},{title:"INK AND IRON",sub:"Navjeevan Press",ch:"M",at:Vt,reward:150,unlock:"Meera gave you a rifle. Rifle rounds now sold at Lala's Godown (\u2694).",async run(n){let e=n.ped("meera",Vt.x+1.6,Vt.z-1,{name:"Meera"});e.face=h.player.pos,await n.talk([["Meera","Arjun Rane. I teach arithmetic by day. By night this press prints what the Raj has banned."],["Arjun","I am a thief, teacher-ji. Not a patriot."],["Meera","You went to jail for mill workers you did not even know. Deliver these bulletins to five drops before the evening patrol. Then tell me what you are."]]),n.obj("Deliver the bulletins to the five drops"),n.timer(240),await n.collect([Et(4,8),Et(3,5),Et(6,3),Et(9,5),Et(7,7)],"\u2709","Bulletin delivered"),n.stopTimer(),n.obj("Return to Navjeevan Press"),await n.goto(Vt,7),await n.talk([["Meera","All five? Then the city reads tomorrow\u2014 wait. Whistles."],["Meera","Pike's men. They have found the press!"]]),n.failIf(()=>e.dead,"Meera was killed.");let t=Nn(n,"police",[[Vt.x-30,Se(9)+2,"lathi"],[Vt.x+28,Se(9)-2,"lathi"],[Vt.x-34,Se(9)-3,"revolver"],[Vt.x+34,Se(9)+3,"revolver"]],{faction:"enemy",mode:"hostile",acc:.8});t[0].target=e,t[1].target=e,n.obj("Defend Meera and the press"),await n.dead(t);let i=Nn(n,"police",[[Vt.x-60,Se(9),"revolver"],[Vt.x+60,Se(9),"revolver"],[De(6),Se(9)+50,"revolver"],[De(7),Se(9)+50,"lathi"],[Vt.x+50,Se(9)+3,"lathi"]],{faction:"enemy",mode:"hostile",acc:.8});i[3].target=e,n.chat([["Meera","More of them from the Fort road!"]]),await n.dead(i),n.give("rifle",15),await n.talk([["Meera","You stayed. A thief would have run."],["Arjun","A thief knows what things are worth."],["Meera","Take this rifle \u2014 it came from a deserter. And Arjun: the man who owns your friend Bala also owns Inspector Pike."]])}},{title:"THE SETH'S WAGER",sub:"Queen's Parade",ch:"S",at:Dn,reward:1e3,async run(n){let e=n.ped("seth",Dn.x+1.6,Dn.z-1.2);e.face=h.player.pos,await n.talk([["Seth Dhanraj","Captain Fenwick of the Gymkhana says no native can drive. I have wagered five thousand rupees that mine can."],["Arjun","I am your native now?"],["Seth Dhanraj","You are whatever I pay for. His time round the Parade is two minutes. Beat it and a thousand is yours."]]);let t=n.veh("roadster",Dn.x+9,Se(7)-5.1,Ss,{color:"#8c1c1c"});n.failIf(()=>t.dead,"The Bentley was wrecked."),n.obj("Get in the Bentley"),await n.enter(t);for(let i of["3","2","1"])h.ui.banner(i,"","#fff",.9),h.sfx.click(),await n.wait(1);h.ui.banner("JAO!","","#9be08a",1.2),h.sfx.pickup(),n.timer(120),await n.race([[11,7],[11,11],[9,11],[9,12],[12,12],[12,8],[10,8]].map(([i,s])=>({x:De(i),z:Se(s)})).concat([Et(10,7)])),n.stopTimer(),await n.talk([["Seth Dhanraj","Ha! Fenwick's face \u2014 like curdled milk. Money well spent."],["Arjun","You enjoy owning things, Seth-ji."],["Seth Dhanraj","Everything in Suryapur is owned, boy. The only question is by whom."]])}},{title:"EMPTY BOWLS",sub:"The grain godown",ch:"M",at:Vt,reward:200,unlock:"Thompson gun now sold at Lala's Godown (\u2694).",async run(n){let e=n.ped("meera",Vt.x+1.6,Vt.z-1);e.face=h.player.pos,await n.talk([["Meera","The Seth has locked out his mill hands. Three weeks without wages. Children in Mill Lands eat once a day."],["Meera","And his godown at the docks is stacked to the roof with hoarded grain."],["Arjun","Then the grain is going for a drive."]]);let t=Et(8,11),i=n.veh("lorry",t.x,Se(11)+5.1,sc,{hp:260});Nn(n,"guard",[[t.x-8,Se(11)+8.5],[t.x+9,Se(11)+8.5],[t.x,Se(11)-8.5],[t.x+16,Se(11)-8.5,"rifle"],[t.x-18,Se(11)-8.5]],{guard:!0,alertR:22,acc:.85}),n.failIf(()=>i.dead,"The grain lorry was destroyed."),n.obj("Steal the grain lorry from the Seth's godown at the docks"),await n.enter(i);let s=[],r=[[De(10),Se(11)],[De(8),Se(9)]].map(([a,o])=>{let l=n.veh("sedan",a,o,0,{ai:"chase",gunner:!0,occupants:2,occKind:"guard",color:"#1b1b1f"});return l.onDismount=c=>{s.push(c),Fe.ents.push(c)},l});n.obj("Drive the grain to the mill colony in Mill Lands"),n.chat([["Arjun","The Seth's gunmen. He will know by tonight who took his grain."]]),await n.goto(Et(1,5),8,{veh:i,stop:!0});for(let a of r)!a.dead&&a.occupants&&(it(a.pos,i.pos)<130?a.dismount():a.occupants=0);s.some(a=>!a.dead)&&(n.obj("Defend the grain"),await n.dead(s)),await n.talk([["Arjun",'Under the seat \u2014 the godown ledger. "Paid to Insp. Pike, Rs 2000, for the Rane matter, 1938."'],["Arjun","The riot. The two years. Dhanraj bought them like a sack of sugar."],["Arjun","Now I know what I am, Meera."]])}},{title:"BLACK MARIA",sub:"The prison van",ch:"M",at:Ei,reward:500,async run(n){let e=n.ped("meera",Ei.x+1.6,Ei.z+1.2);e.face=h.player.pos,await n.talk([["Meera","Pike took Imran at dawn. The Seth wants you to come out where he can see you."],["Meera","They move him from Headquarters to Central Jail in the Black Maria. Once those gates shut, he is gone."],["Arjun","Then the van does not arrive."]]),n.give("revolver",24);let t=n.veh("van",De(8)+32,Se(9)-3,Ss,{locked:!0,minHp:80}),i=n.veh("police",De(8)+18,Se(9)-3,Ss,{locked:!0,ai:"chase",target:t,keep:15,occupants:2});i.occFaction="enemy",i.occWeapon="revolver";let s=[];i.onDismount=c=>{s.push(c),Fe.ents.push(c)},n.obj("Intercept the Black Maria near Police Headquarters");let r=n.blip(t,"V","#6fa3ff"),a=h.clock;await n.until(()=>it(mr(),t.pos)<170||h.clock>a+55),t.setRoute(xa([[8,9],[9,9],[9,5],[11,5],[11,10]]).slice(1),10.5);let o=n.failIf(()=>t.arrived,"Imran is inside Central Jail.");n.obj("Stop the Black Maria \u2014 ram it or shoot it"),n.tip("The blue bar under your health is your vehicle. Garages (\u2699) repair it."),await n.until(()=>t.hp<=170),n.unwatch(o),n.unblip(r),t.ai=null,t.driver=!1;for(let c of[-1,1])s.push(n.ped("police",t.pos.x+c*2.6,t.pos.z+1,{faction:"enemy",mode:"hostile",weapon:"revolver",acc:.85}));s.push(n.ped("police",t.pos.x,t.pos.z-4.5,{faction:"enemy",mode:"hostile",weapon:"rifle",acc:.85})),!i.dead&&i.occupants&&i.dismount(),n.obj("Deal with the escort"),await n.dead(s);let l=n.ped("imran",t.pos.x+2.5,t.pos.z-3.5,{mode:"follow",name:"Imran"});n.failIf(()=>l.dead,"Imran was killed."),await n.talk([["Imran","Arjun! I told them you would come. They laughed."],["Arjun","Laugh later. Half the Fort is behind us."]]),n.heat(4),n.obj("Lose the police"),await n.until(()=>h.wanted===0),n.obj("Take Imran to your chawl"),await n.goto(dr,4,{foot:!0}),await n.talk([["Imran","In the lock-up Pike talked, bhai. The Seth keeps his real wealth in four black-market stockpiles."],["Imran","Burn those, and Dhanraj is just a fat man in a big house."]])}},{title:"BONFIRE OF LEDGERS",sub:"Four stockpiles",ch:"I",at:Ei,reward:1500,async run(n){let e=n.ped("imran",Ei.x+1.6,Ei.z+1.2);e.face=h.player.pos,await n.talk([["Imran","Four stockpiles. Two on the quay, one on the old maidan, one out west past the fields."],["Imran","I made these in my cousin's kitchen. Light, throw, run. In that order."],["Arjun","Swadeshi, at least."]]),n.give("bomb",12),n.give("revolver",24);let t=[{x:-150,z:446},{x:200,z:446},{x:De(9)+36,z:Se(4)+20},{x:-456,z:-100}],i=t.map(r=>n.target(r.x,r.z));for(let r of t)Nn(n,"guard",[[r.x-6,r.z-2],[r.x+6,r.z+1],[r.x+1,r.z-5,"rifle"]],{guard:!0,alertR:24,acc:.85});let s=i.map(r=>n.blip(r,"\u2739","#ff9a3f"));n.obj("Destroy the Seth's four stockpiles"),n.tip("<b>6</b> \u2014 desi bombs. <b>Left click</b> throws where you look. Stand back."),await n.until(()=>{let r=0;return i.forEach((a,o)=>{a.dead&&(r++,s[o]&&(n.unblip(s[o]),s[o]=null,h.ui.toast(`Stockpile destroyed ${r}/4`)))}),r===4}),h.wanted>0&&(n.obj("Lose the police"),await n.until(()=>h.wanted===0)),await n.talk([["Arjun","Four fires on the skyline. The whole city can see what the Seth was hiding."],["Arjun","He has one move left: run."]])}},{title:"THE LAST TIDE",sub:"Finale",ch:"M",at:Vt,reward:5e3,async run(n){let e=n.ped("meera",Vt.x+1.6,Vt.z-1);e.face=h.player.pos,await n.talk([["Meera","The Seth has booked passage on the steamer Varuna. She sails on the evening tide with his gold aboard."],["Meera","Pike rides with him. If they reach the ship, the mill hands get nothing and you stay a convict forever."],["Arjun","Then they do not reach the ship."]]),n.setTime(18.2),n.rain(!0),n.give("revolver",36);let t=Et(10,7),i=Nn(n,"guard",[[Dn.x-8,Dn.z],[Dn.x+8,Dn.z],[t.x-16,t.z+8.4,"rifle"],[t.x+16,t.z+8.4],[Dn.x-3,Dn.z-9,"tommy"],[Dn.x+4,Dn.z-12,"rifle"]],{guard:!0,alertR:32,acc:.9}),s=n.veh("limo",De(10)+30,Se(7)+3,sc,{locked:!0,minHp:400});n.veh("roadster",t.x+26,Se(7)-5.1,Ss,{color:"#1f3d2c"}),n.obj("Storm Bhatia Villa in Civil Lines"),await n.dead(i),await n.talk([["Arjun","The limousine \u2014 he is running for the docks!"]]);let r=De(6);s.setRoute([...xa([[11,7],[10,7],[10,12],[6,12]]).slice(1),{x:r,z:446},{x:r,z:461}],17);let a=n.ped("pike",r,486,{guard:!0,alertR:55,name:"Pike"}),o=Nn(n,"police",[[r-4,470,"rifle"],[r+4,477,"revolver"],[r-3,500,"rifle"],[r+3,494,"revolver"],[r-2,506,"revolver"]],{faction:"enemy",guard:!0,alertR:55,acc:.9}),l=n.ped("seth",r,514,{heading:Math.PI});l.invulnerable=!0;let c=n.blip(s,"S","#ff5a4a"),u=n.failIf(()=>!s.arrived&&it(mr(),s.pos)>290,"The Seth escaped.");n.obj("Chase the Seth to the docks \u2014 do not lose him"),await n.until(()=>s.arrived||s.ri>=s.route.length-1),n.unwatch(u),n.unblip(c),n.obj("Finish Inspector Pike and his men"),n.chat([["Pike","Rane! I should have had you hanged in thirty-eight!"]]),await n.dead([a,...o]),n.obj("Confront Seth Dhanraj at the end of the pier"),await n.goto({x:r,z:510},4,{foot:!0}),l.face=h.player.pos,await n.talk([["Seth Dhanraj","Arjun. Beta. Name a price. Ten thousand. Fifty. I made you \u2014 I can make you again."],["Arjun","You bought two years of my life for two thousand rupees. I read the ledger."],["Seth Dhanraj","Then shoot, and be a murderer as well as a thief!"],["Arjun","No. The mill hands are walking down this pier behind me. You will explain your godowns to them."],["Meera","The gold goes back to Mill Lands, Arjun. All of it."],["Arjun","All of it. ...Most of it."]]),h.save.done=!0,await n.card("SURYAPUR \xB7 1940",`Seth Dhanraj Bhatia was tried by the men he had starved,
and lived to be ashamed.

Inspector Pike was buried at the Company's expense.

Arjun Rane was never caught again.
Seven years later the flag over the Fort changed.

Thank you for playing RAJ.
The city is yours \u2014 roam free.`)}}],rp=Fe;var Aa="raj1940.save.v1",li=n=>document.getElementById(n),oc=!1,ap=!1,op=0;function Uy(){let n=h.renderer=new Il({antialias:!0,powerPreference:"high-performance"}),e=matchMedia("(pointer: coarse)").matches;n.setPixelRatio(Math.min(window.devicePixelRatio,e?1.25:1.5)),n.setSize(innerWidth,innerHeight),n.shadowMap.enabled=!0,n.shadowMap.type=Bo,n.toneMapping=ta,n.toneMappingExposure=1.05,li("game").appendChild(n.domElement),h.scene=new Fr,h.camera=new Gt(62,innerWidth/innerHeight,.25,1500),h.camera.position.set(-36,30,-330),$d(),Ed(h.scene),Xd(),kd(),Fy(),Oy(),h.player.pos.set(tt(5,1).x,0,tt(5,1).z),h.cam.yaw=Math.PI,h.time=480,h.ui.showTitle(!!localStorage.getItem(Aa)),requestAnimationFrame(cp)}h.saveGame=()=>{let n=h.player;try{localStorage.setItem(Aa,JSON.stringify({...h.save,money:h.money,owned:n.owned,ammo:n.ammo,clip:n.clip,cur:n.cur,time:h.time}))}catch{}};function lp(){sp();for(let e of[...h.peds])e.remove();for(let e of[...h.vehicles])e.remove();let n=h.player;n.vehicle=null,n.lastVehicle=null,n.dead=!1,n.hp=n.maxHp,n.model.visible=!0,n.model.rotation.set(0,0,0),Zi(),h.cutscene=!1,h.rain=!1}function au(n){if(h.sfx.init(),h.touch)try{let i=document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen();i&&i.catch&&i.catch(()=>{}),screen.orientation&&screen.orientation.lock&&screen.orientation.lock("landscape").catch(()=>{})}catch{}lp();let e=h.player,t=null;if(n)try{t=JSON.parse(localStorage.getItem(Aa))}catch{t=null}t?(h.save={mission:t.mission||0,pamphlets:t.pamphlets||[],done:!!t.done},h.money=t.money||0,e.owned=t.owned||{fist:!0},e.ammo={revolver:0,rifle:0,tommy:0,bomb:0,...t.ammo},e.clip={revolver:0,rifle:0,tommy:0,...t.clip},e.cur=e.owned[t.cur]?t.cur:"fist",h.time=t.time||480,e.pos.set(dr.x,0,dr.z+2.5),h.cam.yaw=0):(h.save={mission:0,pamphlets:[],done:!1},h.money=0,e.owned={fist:!0},e.ammo={revolver:0,rifle:0,tommy:0,bomb:0},e.clip={revolver:0,rifle:0,tommy:0},e.cur="fist",e.pos.set(tt(5,1).x,0,tt(5,1).z),h.cam.yaw=Math.PI*.75,h.time=480),ys(e.ch,e.cur),Vd(),h.started=!0,h.paused=!1,h.ui.hideTitle(),h.ui.pause(!1),h.ui.fade(0),ou(),!t||h.save.mission===0?su(0):h.save.mission>=gr.length&&h.ui.toast("The story is told. Suryapur is yours to roam.")}function ou(){if(h.touch)return;let n=h.renderer.domElement;if(n.requestPointerLock)try{let e=n.requestPointerLock();e&&e.catch&&e.catch(()=>{})}catch{}}function lc(n){h.started&&(h.paused=n,h.ui.pause(n),n?(h.keys={},h.mouse.l=h.mouse.r=!1,document.pointerLockElement&&document.exitPointerLock()):ou())}function Fy(){addEventListener("keydown",n=>{(n.code==="Tab"||n.code==="Space"||n.code.startsWith("Arrow"))&&n.preventDefault(),n.repeat||(h.pressed[n.code]=!0),h.keys[n.code]=!0,n.code==="KeyP"&&h.started&&lc(!h.paused)}),addEventListener("keyup",n=>{h.keys[n.code]=!1}),addEventListener("blur",()=>{h.keys={},h.mouse.l=h.mouse.r=!1}),addEventListener("mousemove",n=>{oc&&!h.paused&&(h.mouse.dx+=n.movementX,h.mouse.dy+=n.movementY)}),addEventListener("mousedown",n=>{!h.started||h.paused||(!oc&&!h.menuOpen&&ou(),n.button===0?(h.mouse.l=!0,h.mouse.lp=!0):n.button===2&&(h.mouse.r=!0))}),addEventListener("mouseup",n=>{n.button===0?h.mouse.l=!1:n.button===2&&(h.mouse.r=!1)}),addEventListener("wheel",n=>{h.mouse.wheel=n.deltaY},{passive:!0}),addEventListener("contextmenu",n=>n.preventDefault()),document.addEventListener("pointerlockchange",()=>{oc=!!document.pointerLockElement,oc?ap=!0:ap&&h.started&&!h.paused&&!h.menuOpen&&!h.ui.mapOpen()&&lc(!0)}),addEventListener("resize",()=>{h.renderer.setSize(innerWidth,innerHeight),h.camera.aspect=innerWidth/innerHeight,h.camera.updateProjectionMatrix()}),li("new").onclick=()=>{(!localStorage.getItem(Aa)||confirm("Start a new game? Your saved game will be replaced when you next save."))&&au(!1)},li("continue").onclick=()=>au(!0),li("mclose").onclick=()=>h.ui.closeMenu(),li("resume").onclick=()=>lc(!1),li("mute").onclick=n=>{n.target.textContent="SOUND: "+(h.sfx.mute()?"OFF":"ON")},li("quit").onclick=()=>{h.missionActive()||h.saveGame(),h.started=!1,h.paused=!0,h.ui.pause(!1),lp(),h.ui.showTitle(!!localStorage.getItem(Aa))}}function Oy(){if(h.touch=matchMedia("(pointer: coarse)").matches,!h.touch)return;document.body.classList.add("touch");let n=li("touch"),e=li("stick"),t=e.firstElementChild,i=null,s=0,r=0,a=null,o=0,l=0,c=d=>d.target.closest?d.target.closest(".tb"):null;n.addEventListener("touchstart",d=>{d.preventDefault(),h.sfx.init();for(let f of d.changedTouches){let p=c(f);if(p){let x=p.dataset;x.k&&(h.pressed[x.k]=!0,h.keys[x.k]=!0,x.k==="KeyP"&&lc(!h.paused)),x.m&&(h.mouse.l=!0),x.t&&(h.mouse.r=!h.mouse.r,p.classList.toggle("on",h.mouse.r)),x.w&&(h.mouse.wheel=1),p.classList.add("on");continue}h.mouse.lp=!0,f.clientX<innerWidth*.42&&i===null?(i=f.identifier,s=f.clientX,r=f.clientY,e.style.display="block",e.style.left=s+"px",e.style.top=r+"px",t.style.transform=""):a===null&&(a=f.identifier,o=f.clientX,l=f.clientY)}},{passive:!1}),n.addEventListener("touchmove",d=>{d.preventDefault();for(let f of d.changedTouches)if(f.identifier===i){let p=f.clientX-s,x=f.clientY-r,M=Math.hypot(p,x),g=52;M>g&&(p*=g/M,x*=g/M),t.style.transform=`translate(${p}px,${x}px)`,h.axis.x=p/g,h.axis.y=-x/g}else f.identifier===a&&(h.mouse.dx+=(f.clientX-o)*2.4,h.mouse.dy+=(f.clientY-l)*2.4,o=f.clientX,l=f.clientY)},{passive:!1});let u=d=>{for(let f of d.changedTouches)if(f.identifier===i)i=null,h.axis.x=h.axis.y=0,e.style.display="none";else if(f.identifier===a)a=null;else{let p=c(f);if(p){let x=p.dataset;x.k&&(h.keys[x.k]=!1),x.m&&(h.mouse.l=!1),x.t||p.classList.remove("on")}}};n.addEventListener("touchend",u),n.addEventListener("touchcancel",u);for(let d of["card"])li(d).addEventListener("touchstart",()=>{h.mouse.lp=!0})}function cp(n){requestAnimationFrame(cp);let e=Math.min(.05,(n-op)/1e3||.016);op=n;let t=h.started&&!h.paused&&!h.menuOpen&&!h.ui.mapOpen()&&!h.ui.cardActive();if(np(),h.dt=t?e:0,t){for(let i=h.debugSteps||1;i>0;i--)h.clock+=e,qd(e),Nd(e),Id(e),i>1&&(ru(e),h.pressed={});Hd(e),Gh(e),Yd(e)}else if(!h.started){let i=n*4e-5;h.camera.position.set(Math.sin(i)*260,90,200+Math.cos(i)*260),h.camera.lookAt(0,0,150),Gh(e)}h.started&&!h.paused&&!h.menuOpen&&!h.ui.mapOpen()&&ru(h.dt),ip(e,h.dt),h.renderer.render(h.scene,h.camera),h.pressed={},h.mouse.dx=h.mouse.dy=0,h.mouse.lp=!1,h.mouse.wheel=0}window.G=h;window.RAJ={startMission:su,startGame:au,M:rp};Uy();})();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
