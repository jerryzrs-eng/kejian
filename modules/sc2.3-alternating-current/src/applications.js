Courseware.acApplications={
 stepCurrent(t){t=((t%1)+1)%1;return t<.2?1:t<.5?2:t<.8?-2:-1;},
 stepHeat(t){return Math.min(t,.2)+4*Math.max(0,Math.min(t,.8)-.2)+Math.max(0,t-.8);},
 sineHeat(t,peak=2,R=1){return R*peak*peak*(t/2-Math.sin(4*Math.PI*t)/(8*Math.PI));},
 transformer(U1,n1,n2,R){const U2=U1*n2/n1,I2=U2/R,P=U2*I2,I1=P/U1;return {U1,n1,n2,R,U2,I2,I1,P};},
 line(P,U,r){const I=P/U;return {I,loss:I*I*r,drop:I*r,received:P-I*I*r};},
 design(){const P=100000,loss=5000,r=8,I=Math.sqrt(loss/r),drop=I*r,U2=P/I,U3=U2-drop;return {I,drop,U2,U3,I4:(P-loss)/220,stepUp:250/U2,stepDown:U3/220};}
};
