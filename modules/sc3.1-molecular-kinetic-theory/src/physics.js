// Distances and energies in the qualitative pair model are expressed in reduced units.
Courseware.molecularPhysics = (() => {
  function potential(q) {
    const u=Math.exp(-4.5*(q-1));
    return u*u-2*u;
  }
  function force(q) {
    const u=Math.exp(-4.5*(q-1));
    return 9*u*(u-1);
  }
  const oxygen = [
    [1.4,8.1,17.0,21.4,20.4,15.1,9.2,4.5,2.0,0.9],
    [0.7,5.4,11.9,17.4,18.6,16.7,12.9,7.9,4.6,3.9]
  ];
  const filmVolume = 1 / (58*1000); // cm³ of pure acid per drop
  return {potential,force,oxygen,filmVolume};
})();
