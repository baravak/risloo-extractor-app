const EIGMI93 = require("./EIGMI93");

// EIGMI9A, the second form of EIGMI (four mandatory demographic prerequisites), has the same
// items, key and score as EIGMI93, so its profile is completely identical to EIGMI93.

class EIGMI9A extends EIGMI93 {
  static partials = {
    EIGMI93: "samples/EIGMI93.hbs",
  };
}

module.exports = EIGMI9A;
