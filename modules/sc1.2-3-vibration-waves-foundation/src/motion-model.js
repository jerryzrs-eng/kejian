// Position is measured downwards from equilibrium, in diagram units.
// The bar moves the spring's upper end. Resistance is proportional to mass velocity.
Courseware.foundationMotion = (() => {
  const tau = 2*Math.PI;
  const driveHz = 3, omega = tau*driveHz, natural = tau*4, damping = 2.6;
  const barAmplitude = 24;
  function bar(t) { return barAmplitude*Math.cos(omega*t); }
  function released(t) {
    const wd = Math.sqrt(natural**2-damping**2);
    return 68*Math.exp(-damping*t)*(Math.cos(wd*t)+damping/wd*Math.sin(wd*t));
  }
  // Steady solution of y'' + 2γy' + ω₀²y = ω₀² y_bar.
  const detuning = natural**2-omega**2, drag = 2*damping*omega;
  function driven(t) {
    return natural**2*barAmplitude*(detuning*Math.cos(omega*t)+drag*Math.sin(omega*t))/
      (detuning**2+drag**2);
  }

  // Small angles. D's much heavier bob maintains the drive over the observation
  // interval. The other bobs start at rest relative to a weakly moving beam.
  const lengths = [258,318,357,258,131,197,258], driver = 3;
  const period = 1.45, w = tau/period, loss = 0.26, beamAmplitude = 5.9;
  function frequency(i) { return w*Math.sqrt(lengths[driver]/lengths[i]); }
  function beam(t) { return beamAmplitude*Math.cos(w*t); }
  function angle(i,t,free) {
    const w0 = frequency(i);
    if(free) return .145*Math.cos(w0*t);
    if(i === driver) return .19*Math.cos(w*t);
    // θ'' + 2γθ' + (g/L)θ = -beam''/L. Include the decaying transient.
    const d = w0**2-w**2, b = 2*loss*w, wd = Math.sqrt(w0**2-loss**2);
    const force = beamAmplitude*w*w/lengths[i];
    const a = force*d/(d*d+b*b), c = force*b/(d*d+b*b);
    return a*Math.cos(w*t)+c*Math.sin(w*t)-Math.exp(-loss*t)*
      (a*Math.cos(wd*t)+(c*w+loss*a)/wd*Math.sin(wd*t));
  }
  return {bar,released,driven,driveHz,angle,beam,lengths,period,driver};
})();
