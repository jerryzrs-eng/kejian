Courseware.oscillationPhysics = (function () {
  'use strict';
  const turn = 2 * Math.PI;
  const clean = v => Math.abs(v) < 1e-10 ? 0 : v;

  // The upper plate is the q reference. Positive i enters it from the top wire.
  function state(phase) {
    return { q: clean(Math.cos(turn * phase)), i: clean(-Math.sin(turn * phase)) };
  }

  // After switching, a damped LC discharge starts at maximum voltage and zero current.
  function sensorVoltage(t) {
    const damping = 3.6, omega = 4 * turn;
    return clean(Math.exp(-damping*t) * (Math.cos(omega*t) + damping/omega * Math.sin(omega*t)));
  }

  function period(inductance, capacitance) {
    return turn * Math.sqrt(inductance * capacitance);
  }

  // All three traces use the same audio signal and time window. Integrate the
  // audio sine for FM so the instantaneous frequency follows the signal.
  function modulated(t, depth, mode) {
    const audio = Math.sin(turn*t), basePhase = turn*14*t;
    if (mode === 'am') return (1 + depth*audio) * Math.sin(basePhase);
    if (mode === 'fm') return Math.sin(basePhase + 5*depth*(1-Math.cos(turn*t)));
    return Math.sin(basePhase);
  }

  // Series tuned receiver with fixed L and R, varied C; peak-normalised response.
  function response(stationKHz, tunedKHz) {
    const reactance = 18*(stationKHz/756)*(1-(tunedKHz/stationKHz)**2);
    return 1/Math.hypot(1,reactance);
  }
  return {state, sensorVoltage, period, modulated, response};
})();
