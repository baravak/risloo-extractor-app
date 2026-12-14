const { Profile } = require("../Profile");

// ---------------------------------------------------------------------------
// No Figma design: built from the approved brief (EIGMI_profile_brief_fa.md) on
// the ISKS93 design, with the same geometry, type sizes and colours. One
// semicircle gauge, 0 at the left and 100 % at the right, filled by the stored
// percent; the percent and "raw از 10" in the centre. No levels, zones,
// boundary lines, interpretation or score-dependent colour.
// ---------------------------------------------------------------------------
const CORNER = 6; // corner radius of the ring's two ends (ISKS93)

class EIGMI93 extends Profile {
  static pages = 1;

  // EIGMI93: ten yes/no items, «بلی» = 1 and «خیر» = 0, summed into one total
  // (0..10). `total_percent` = raw ÷ 10 as a 3-decimal fraction; it drives both
  // the fill and the "٪ NN" readout so the two never disagree.
  labels = {
    L1: { eng: "total_raw", title: "هوش وجودی", max: 10 },
    L2: { eng: "total_percent" },
  };

  profileSpec = {
    sample: {
      name: "پرسشنامه هوش وجودی (بخشی از پرسشنامه هوش‌های چندگانه والتر مک کنزی)",
      multiProfile: false,
      questions: false,
      defaultFields: true,
      fields: [],
    },
    profile: {
      get dimensions() {
        return {
          width: 250 + 2 * this.padding.x, // Chart layer 250 wide
          height: 187 + 2 * this.padding.y, // Chart layer 187 tall
        };
      },
      // Exactly ISKS93's padding, so both gauges render at the same size and place.
      padding: {
        x: 346.5,
        y: 283.5,
      },
    },
    labels: Object.values(this.labels),
  };

  constructor(dataset, options, config = {}) {
    super();
    // `_extractData` turns a stored 0 into undefined (`score[key] || …`). An
    // all-«خیر» sheet scores 0, so keep the scoring output itself and read a
    // stored 0 as a real score, not as a missing one (SEST93).
    this.storedScore = (dataset && dataset.score) || {};
    this._init(dataset, options, config);
  }

  _calcContext() {
    const [raw, percent] = this.dataset.score;

    // A field that is absent, null or empty means no result was produced:
    // nothing is drawn, so no 0 stands in for a missing score.
    const stored = (key) => this.storedScore[key];
    const present = (v) => v !== undefined && v !== null && v !== "";
    const hasScore = present(stored(raw.label.eng)) && present(stored(percent.label.eng));
    if (!hasScore) return [{ hasScore }];

    // The stored percent is a 3-decimal fraction, clamped to [0, 1] so it can
    // never overflow the ring. The page shows it × 100 as a whole number with
    // halves up, in integer arithmetic.
    const p = Math.min(Math.max(Number(stored(percent.label.eng)), 0), 1);
    const thousandths = Math.round(p * 1000);

    const total = {
      title: raw.label.title,
      raw: Number(stored(raw.label.eng)),
      max: raw.label.max,
      pct: Math.floor((thousandths + 5) / 10),
      filled: thousandths > 0,
      // 0 % at the left base (π), clockwise over the top to 100 % at the right
      // base (2π).
      zeta: Math.PI * (1 + thousandths / 1000),
      // The leading edge is a flat radial line; at 100 % it meets the ring's
      // rounded right end and takes the same corners.
      endCorner: thousandths === 1000 ? CORNER : 0,
    };

    return [{ hasScore, total, corner: CORNER }];
  }
}

module.exports = EIGMI93;
