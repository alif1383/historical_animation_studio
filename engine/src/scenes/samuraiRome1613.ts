import { TOKENS } from '../theme/tokens';
import type { SceneDefinition } from '../engine/schema';

const SAMURAI_CRIMSON = '#B91C1C';
const PAPAL_PURPLE = '#6B21A8';
const PAPAL_IVORY = '#F4ECD8';
const SHOGUNATE_NAVY = '#1E293B';

/**
 * Historical Short: The Samurai Who Sailed to Mexico and Rome (1613–1620)
 * Vertical 9:16 Historical Short · 47.80s (30 FPS, classic <= 60s YouTube Shorts)
 *
 * Act I   (0.00–9.03s):  Pacific Launch Hook Map (`OCT 1613`) — Sendai/Ishinomaki launch,
 *                        custom galleon *San Juan Bautista* crossing east into the Pacific.
 * Act II  (9.03–18.56s): Sendai Castle Diplomatic Hall (`OCT 1613 · SENDAI`) — Warlord Date
 *                        Masamune dispatches samurai Hasekura Tsunenaga & 180 crew.
 * Act III (18.56–29.09s): Two-Ocean Journey Map (`1614 - 1615`) — Acapulco (Mexico) ->
 *                        Atlantic Ocean -> King Philip III in Madrid -> march into Rome!
 * Act IV  (29.09–38.21s): Vatican Diplomatic Hall (`NOV 1615 · ROME`) — Comedic Roman
 *                        Courtier close-up (8 FPS mouth `29.15–32.66s`) -> Pope Paul V grants
 *                        Hasekura Honorary Roman Citizenship (`ROMAN CITIZEN · 1615` scroll).
 * Act V   (38.21–47.80s): Outdoor Japanese Coastal Gate (`1620 · JAPAN`) — Tokugawa Shogunate
 *                        slams `"JAPAN CLOSED! · 1620"` with `#censor-blur` puff -> Hasekura
 *                        `deadpan_squint` / `facepalm_groan` close-up (8 FPS mouth `43.57–47.25s`).
 */
export const SAMURAI_ROME_1613_SCENE: SceneDefinition = {
  id: 'samurai-rome-1613',
  title: 'The Samurai Who Sailed to Mexico and Rome',
  subtitle:
    'In 1613, Japanese warlord Date Masamune sent samurai Hasekura Tsunenaga across two oceans to Mexico and Rome — only for Japan to lock its borders before he returned',
  dateLabel: 'OCT 1613',
  durationSec: 47.8,
  width: TOKENS.canvas.width,
  height: TOKENS.canvas.height,
  fps: TOKENS.timing.fps,

  acts: [
    {
      id: 'act-1-pacific-hook',
      title: 'Act I · A Samurai Galleon Sets Sail',
      startTime: 0,
      endTime: 9.03,
      dateLabel: 'OCT 1613',
      caption:
        'In 1613, a Japanese warlord built a European galleon and sent a samurai ambassador across two oceans to march through Mexico and meet the Pope in Rome.',
    },
    {
      id: 'act-2-sendai-castle',
      title: 'Act II · Date Masamune’s Trade Mission',
      startTime: 9.03,
      endTime: 18.56,
      dateLabel: 'OCT 1613 · SENDAI',
      caption:
        'Northern warlord Date Masamune launched the San Juan Bautista with samurai diplomat Hasekura Tsunenaga and 180 crew.',
    },
    {
      id: 'act-3-two-oceans-map',
      title: 'Act III · Acapulco, Madrid & Rome',
      startTime: 18.56,
      endTime: 29.09,
      dateLabel: '1614 - 1615',
      caption:
        'Hasekura crossed the Pacific to Acapulco, trekked across Mexico, sailed the Atlantic to Madrid, and marched into Rome in full samurai robes.',
    },
    {
      id: 'act-4-rome-vatican',
      title: 'Act IV · Honorary Roman Citizen',
      startTime: 29.09,
      endTime: 38.21,
      dateLabel: 'NOV 1615 · ROME',
      caption:
        'Stunned Roman courtiers and Pope Paul V welcomed Hasekura warmly, and the Roman Senate granted him honorary citizenship and nobility.',
    },
    {
      id: 'act-5-sakoku-twist',
      title: 'Act V · Japan Slams Its Borders Shut',
      startTime: 38.21,
      endTime: 47.8,
      dateLabel: '1620 · JAPAN',
      caption:
        'After seven years sailing around the world for trade, Hasekura returned home in 1620 only to find the Tokugawa Shogunate had locked Japan’s borders shut.',
    },
  ],

  // 100% verbatim word-synced subtitles auto-timed strictly inside each measured Gemini TTS WAV
  subtitles: [
    // Clip 1 (0.14 - 8.97s)
    { id: 'sr-sub-1', startTime: 0.14, endTime: 0.68, text: 'IN 1613,' },
    { id: 'sr-sub-2', startTime: 0.68, endTime: 1.31, text: 'A JAPANESE' },
    { id: 'sr-sub-3', startTime: 1.31, endTime: 2.23, text: 'WARLORD BUILT A' },
    { id: 'sr-sub-4', startTime: 2.23, endTime: 3.19, text: 'EUROPEAN GALLEON' },
    { id: 'sr-sub-5', startTime: 3.19, endTime: 3.85, text: 'AND SENT A' },
    { id: 'sr-sub-6', startTime: 3.85, endTime: 4.3, text: 'SAMURAI' },
    { id: 'sr-sub-7', startTime: 4.3, endTime: 5.31, text: 'AMBASSADOR ACROSS' },
    { id: 'sr-sub-8', startTime: 5.31, endTime: 6.12, text: 'TWO OCEANS TO' },
    { id: 'sr-sub-9', startTime: 6.12, endTime: 6.92, text: 'MARCH THROUGH' },
    { id: 'sr-sub-10', startTime: 6.92, endTime: 7.84, text: 'MEXICO AND MEET' },
    { id: 'sr-sub-11', startTime: 7.84, endTime: 8.55, text: 'THE POPE IN' },
    { id: 'sr-sub-12', startTime: 8.55, endTime: 8.97, text: 'ROME!' },

    // Clip 2 (9.09 - 18.50s)
    { id: 'sr-sub-13', startTime: 9.09, endTime: 10.04, text: 'NORTHERN WARLORD' },
    { id: 'sr-sub-14', startTime: 10.04, endTime: 10.82, text: 'DATE MASAMUNE' },
    { id: 'sr-sub-15', startTime: 10.82, endTime: 11.61, text: 'WANTED DIRECT' },
    { id: 'sr-sub-16', startTime: 11.61, endTime: 12.57, text: 'TRADE WITH SPAIN' },
    { id: 'sr-sub-17', startTime: 12.57, endTime: 13.22, text: 'AND ROME.' },
    { id: 'sr-sub-18', startTime: 13.22, endTime: 14.08, text: 'SO HE LAUNCHED' },
    { id: 'sr-sub-19', startTime: 14.08, endTime: 14.84, text: 'THE SAN JUAN' },
    { id: 'sr-sub-20', startTime: 14.84, endTime: 15.62, text: 'BAUTISTA WITH' },
    { id: 'sr-sub-21', startTime: 15.62, endTime: 16.57, text: 'SAMURAI DIPLOMAT' },
    { id: 'sr-sub-22', startTime: 16.57, endTime: 17.07, text: 'HASEKURA' },
    { id: 'sr-sub-23', startTime: 17.07, endTime: 18.09, text: 'TSUNENAGA AND 180' },
    { id: 'sr-sub-24', startTime: 18.09, endTime: 18.5, text: 'CREW!' },

    // Clip 3 (18.62 - 29.03s)
    { id: 'sr-sub-25', startTime: 18.62, endTime: 19.15, text: 'IN 1614,' },
    { id: 'sr-sub-26', startTime: 19.15, endTime: 20.08, text: 'HASEKURA CROSSED' },
    { id: 'sr-sub-27', startTime: 20.08, endTime: 20.93, text: 'THE PACIFIC TO' },
    { id: 'sr-sub-28', startTime: 20.93, endTime: 21.49, text: 'ACAPULCO,' },
    { id: 'sr-sub-29', startTime: 21.49, endTime: 22.32, text: 'TREKKED ACROSS' },
    { id: 'sr-sub-30', startTime: 22.32, endTime: 22.77, text: 'MEXICO,' },
    { id: 'sr-sub-31', startTime: 22.77, endTime: 23.39, text: 'SAILED THE' },
    { id: 'sr-sub-32', startTime: 23.39, endTime: 24.34, text: 'ATLANTIC TO KING' },
    { id: 'sr-sub-33', startTime: 24.34, endTime: 25.3, text: 'PHILIP THE THIRD' },
    { id: 'sr-sub-34', startTime: 25.3, endTime: 25.93, text: 'IN MADRID,' },
    { id: 'sr-sub-35', startTime: 25.93, endTime: 26.6, text: 'AND MARCHED' },
    { id: 'sr-sub-36', startTime: 26.6, endTime: 27.38, text: 'STRAIGHT INTO' },
    { id: 'sr-sub-37', startTime: 27.38, endTime: 28.13, text: 'ROME IN FULL' },
    { id: 'sr-sub-38', startTime: 28.13, endTime: 29.03, text: 'SAMURAI ROBES!' },

    // Clip 4 — Roman Courtier (29.15 - 32.66s)
    { id: 'sr-sub-39', startTime: 29.15, endTime: 29.97, text: 'A REAL JAPANESE' },
    { id: 'sr-sub-40', startTime: 29.97, endTime: 30.74, text: 'SAMURAI IN THE' },
    { id: 'sr-sub-41', startTime: 30.74, endTime: 31.26, text: 'VATICAN?' },
    { id: 'sr-sub-42', startTime: 31.26, endTime: 31.84, text: 'MAKE HIM A' },
    { id: 'sr-sub-43', startTime: 31.84, endTime: 32.66, text: 'ROMAN CITIZEN!' },

    // Clip 5 (32.78 - 43.45s)
    { id: 'sr-sub-44', startTime: 32.78, endTime: 33.56, text: 'POPE PAUL THE' },
    { id: 'sr-sub-45', startTime: 33.56, endTime: 34.37, text: 'FIFTH WELCOMED' },
    { id: 'sr-sub-46', startTime: 34.37, endTime: 35.04, text: 'HIM WARMLY,' },
    { id: 'sr-sub-47', startTime: 35.04, endTime: 35.82, text: 'AND THE ROMAN' },
    { id: 'sr-sub-48', startTime: 35.82, endTime: 36.63, text: 'SENATE GRANTED' },
    { id: 'sr-sub-49', startTime: 36.63, endTime: 37.6, text: 'HASEKURA HONORARY' },
    { id: 'sr-sub-50', startTime: 37.6, endTime: 38.21, text: 'NOBILITY.' },
    { id: 'sr-sub-51', startTime: 38.21, endTime: 38.89, text: 'THE CATCH?' },
    { id: 'sr-sub-52', startTime: 38.89, endTime: 39.77, text: 'WHILE HE SAILED' },
    { id: 'sr-sub-53', startTime: 39.77, endTime: 40.65, text: 'SEVEN YEARS FOR' },
    { id: 'sr-sub-54', startTime: 40.65, endTime: 41.04, text: 'TRADE,' },
    { id: 'sr-sub-55', startTime: 41.04, endTime: 41.96, text: "JAPAN'S SHOGUNATE" },
    { id: 'sr-sub-56', startTime: 41.96, endTime: 42.62, text: 'SLAMMED ITS' },
    { id: 'sr-sub-57', startTime: 42.62, endTime: 43.45, text: 'BORDERS SHUT!' },

    // Clip 6 — Hasekura Tsunenaga (43.57 - 47.25s)
    { id: 'sr-sub-58', startTime: 43.57, endTime: 44.48, text: 'I SAILED SEVEN' },
    { id: 'sr-sub-59', startTime: 44.48, endTime: 45.49, text: 'YEARS AROUND THE' },
    { id: 'sr-sub-60', startTime: 45.49, endTime: 46.34, text: 'WORLD AND YOU' },
    { id: 'sr-sub-61', startTime: 46.34, endTime: 47.25, text: 'CLOSED JAPAN?!' },
  ],

  nodes: [
    // =========================================================================
    // ACT I (0.00–9.03s): Japan & Pacific Ocean Hook Map
    // =========================================================================
    {
      id: 'map-japan-pacific',
      type: 'map',
      zIndex: 4,
      x: 0,
      y: 0,
      visible: true,
      viewport: {
        centerLat: 34.5,
        centerLon: 152.5,
        zoom: 5.2,
      },
      oceanColor: TOKENS.colors.oceanTeal,
      defaultLandColor: TOKENS.colors.landTan,
      countryColors: {
        JPN: TOKENS.colors.axisRed,
        KOR: TOKENS.colors.landOlive,
        CHN: TOKENS.colors.landTan,
      },
      cities: [
        {
          id: 'city-ishinomaki',
          name: 'Ishinomaki',
          label: 'SENDAI / ISHINOMAKI',
          lat: 38.4344,
          lon: 141.3028,
          dotColor: TOKENS.colors.cityDotYellow,
          dotRadius: 6.5,
          labelOffsetX: 12,
          labelOffsetY: -12,
          anchor: 'start',
          fontSize: 12.5,
        },
      ],
      regionLabels: [
        { id: 'lbl-japan-1', text: 'JAPAN', lat: 33.8, lon: 136.0, fontSize: 15.5 },
        { id: 'lbl-pacific-1', text: 'PACIFIC OCEAN', lat: 29.5, lon: 162.5, fontSize: 13 },
      ],
      arrows: [
        {
          id: 'arrow-pacific-launch',
          fromLatLon: [38.4344, 141.3028],
          toLatLon: [27.0, 178.5],
          style: 'dashed',
          color: TOKENS.colors.flightPathYellow,
          strokeColor: TOKENS.colors.inkOutline,
          width: 5.5,
          curvature: 0.14,
          progress: 0.06,
          arrowHead: true,
          traveler: 'battleship',
          travelerScale: 0.95,
          travelerColor: TOKENS.colors.woodPlank,
        },
      ],
    },
    {
      id: 'prop-galleon-pacific',
      type: 'prop',
      kind: 'samurai_rome_galleon',
      variant: 'pacific_sail',
      zIndex: 27,
      x: 190,
      y: 715,
      scale: 1.48,
      visible: true,
    },
    {
      id: 'prop-pill-two-oceans',
      type: 'prop',
      kind: 'stamp_banner',
      variant: 'white_pill',
      text: '2 OCEANS · 1613',
      zIndex: 31,
      x: 245,
      y: 235,
      scale: 0.92,
      rotate: -5,
      visible: false,
    },
    {
      id: 'prop-stamp-japan-rome',
      type: 'prop',
      kind: 'stamp_banner',
      variant: 'red_stamp',
      text: 'JAPAN TO ROME!',
      zIndex: 32,
      x: 255,
      y: 315,
      scale: 0.88,
      rotate: 5,
      visible: false,
    },

    // =========================================================================
    // ACT II (9.03–18.56s): Sendai Castle Diplomatic Hall
    // =========================================================================
    {
      id: 'bd-sendai-hall',
      type: 'backdrop',
      kind: 'diplomatic_hall',
      primaryColor: '#4A2B1D',
      secondaryColor: '#7A4229',
      wallFlagCode: 'JPN',
      wallLabel: 'SENDAI · 1613',
      zIndex: 2,
      x: 0,
      y: 0,
      visible: false,
    },
    {
      id: 'char-masamune',
      type: 'character',
      kind: 'leader',
      state: 'pointing',
      expression: 'determined',
      facingAngle: 'three_quarter_right',
      armPose: 'hands_on_hips',
      flagCode: 'JPN',
      uniformColor: SHOGUNATE_NAVY,
      tieColor: TOKENS.colors.statYellow,
      helmetStyle: 'none',
      hairStyle: 'slick',
      hairColor: TOKENS.colors.hairDark,
      mustache: true,
      zIndex: 14,
      x: 136,
      y: 748,
      scale: 2.85,
      visible: false,
    },
    {
      id: 'char-hasekura-sendai',
      type: 'character',
      kind: 'leader',
      state: 'marching',
      expression: 'determined',
      facingAngle: 'side_left',
      armPose: 'running_pump',
      flagCode: 'JPN',
      uniformColor: SAMURAI_CRIMSON,
      tieColor: TOKENS.colors.statYellow,
      helmetStyle: 'none',
      hairStyle: 'slick',
      hairColor: TOKENS.colors.hairDark,
      zIndex: 15,
      x: 565,
      y: 748,
      scale: 2.85,
      visible: false,
    },
    {
      id: 'prop-galleon-sendai',
      type: 'prop',
      kind: 'samurai_rome_galleon',
      variant: 'docked',
      zIndex: 26,
      x: 268,
      y: 356,
      scale: 1.05,
      visible: false,
    },
    {
      id: 'prop-stat-180-crew',
      type: 'prop',
      kind: 'stat_counter',
      text: '180 CREW',
      zIndex: 30,
      x: 248,
      y: 236,
      scale: 0.72,
      visible: false,
    },

    // =========================================================================
    // ACT III (18.56–29.09s): Transoceanic Journey Map (Mexico -> Spain -> Rome)
    // =========================================================================
    {
      id: 'map-mexico-spain-rome',
      type: 'map',
      zIndex: 5,
      x: 0,
      y: 0,
      visible: false,
      viewport: {
        centerLat: 22.0,
        centerLon: -95.0,
        zoom: 3.6,
      },
      oceanColor: TOKENS.colors.oceanTeal,
      defaultLandColor: TOKENS.colors.landTan,
      countryColors: {
        MEX: TOKENS.colors.mexicoYellow,
        ESP: TOKENS.colors.ussrOrange,
        ITA: TOKENS.colors.britainPurple,
        USA: TOKENS.colors.landOlive,
        FRA: TOKENS.colors.landOlive,
      },
      cities: [
        {
          id: 'city-acapulco',
          name: 'Acapulco',
          label: 'ACAPULCO',
          lat: 16.8531,
          lon: -99.8237,
          dotColor: TOKENS.colors.cityDotYellow,
          dotRadius: 6.5,
          labelOffsetX: 10,
          labelOffsetY: 16,
          anchor: 'start',
          fontSize: 12.5,
        },
        {
          id: 'city-madrid',
          name: 'Madrid',
          label: 'MADRID',
          lat: 40.4168,
          lon: -3.7038,
          dotColor: TOKENS.colors.cityDotYellow,
          dotRadius: 6.5,
          labelOffsetX: -4,
          labelOffsetY: -16,
          anchor: 'middle',
          fontSize: 12.5,
        },
        {
          id: 'city-rome',
          name: 'Rome',
          label: 'ROME',
          lat: 41.9028,
          lon: 12.4964,
          dotColor: TOKENS.colors.cityDotYellow,
          dotRadius: 7,
          labelOffsetX: -4,
          labelOffsetY: 20,
          anchor: 'end',
          fontSize: 13.5,
        },
      ],
      regionLabels: [
        { id: 'lbl-mex', text: 'MEXICO', lat: 24.5, lon: -102.0, fontSize: 14.5 },
        { id: 'lbl-esp', text: 'SPAIN', lat: 37.2, lon: -4.8, fontSize: 13.5 },
        { id: 'lbl-ita', text: 'ITALY', lat: 46.0, lon: 13.5, fontSize: 13.5 },
      ],
      arrows: [
        {
          id: 'arrow-pacific-in',
          fromLatLon: [14.5, -124.0],
          toLatLon: [16.8531, -99.8237],
          style: 'dashed',
          color: TOKENS.colors.flightPathYellow,
          strokeColor: TOKENS.colors.inkOutline,
          width: 5,
          curvature: 0.12,
          progress: 0.05,
          arrowHead: true,
          traveler: 'battleship',
          travelerScale: 0.88,
          travelerColor: TOKENS.colors.woodPlank,
        },
        {
          id: 'arrow-mexico-madrid',
          fromLatLon: [16.8531, -99.8237],
          toLatLon: [40.4168, -3.7038],
          style: 'solid',
          color: TOKENS.colors.arrowMagenta,
          strokeColor: TOKENS.colors.inkOutline,
          width: 5.5,
          curvature: 0.22,
          progress: 0.0,
          arrowHead: true,
          traveler: 'battleship',
          travelerScale: 0.9,
          travelerColor: TOKENS.colors.woodPlank,
        },
        {
          id: 'arrow-madrid-rome',
          fromLatLon: [40.4168, -3.7038],
          toLatLon: [41.9028, 12.4964],
          style: 'solid',
          color: TOKENS.colors.flightPathYellow,
          strokeColor: TOKENS.colors.inkOutline,
          width: 5.5,
          curvature: 0.28,
          progress: 0.0,
          arrowHead: true,
          traveler: 'troop_column',
          travelerScale: 0.92,
          travelerColor: SAMURAI_CRIMSON,
        },
      ],
    },
    {
      id: 'prop-galleon-atlantic',
      type: 'prop',
      kind: 'samurai_rome_galleon',
      variant: 'pacific_sail',
      zIndex: 27,
      x: 155,
      y: 665,
      scale: 0.92,
      visible: false,
    },

    // =========================================================================
    // ACT IV (29.09–38.21s): Vatican / Papal Diplomatic Hall (ROME · 1615)
    // =========================================================================
    {
      id: 'bd-rome-vatican',
      type: 'backdrop',
      kind: 'diplomatic_hall',
      primaryColor: '#4C1D95',
      secondaryColor: '#6D28D9',
      wallFlagCode: 'ITA',
      wallLabel: 'ROME · 1615',
      zIndex: 2,
      x: 0,
      y: 0,
      visible: false,
    },
    {
      id: 'char-roman-courtier',
      type: 'character',
      kind: 'officer',
      state: 'talking',
      expression: 'shocked',
      facingAngle: 'front',
      armPose: 'frantic_wave',
      flagCode: 'ITA',
      uniformColor: PAPAL_PURPLE,
      tieColor: TOKENS.colors.statYellow,
      hairStyle: 'side_part',
      hairColor: TOKENS.colors.hairBrown,
      mustache: true,
      isSpeaking: false,
      zIndex: 16,
      x: 344,
      y: 750,
      scale: 2.85,
      visible: false,
    },
    {
      id: 'char-hasekura-rome',
      type: 'character',
      kind: 'leader',
      state: 'idle',
      expression: 'smug',
      facingAngle: 'three_quarter_right',
      armPose: 'salute',
      flagCode: 'JPN',
      uniformColor: SAMURAI_CRIMSON,
      tieColor: TOKENS.colors.statYellow,
      helmetStyle: 'none',
      hairStyle: 'slick',
      hairColor: TOKENS.colors.hairDark,
      zIndex: 15,
      x: 152,
      y: 748,
      scale: 2.85,
      visible: false,
    },
    {
      id: 'char-pope-paul',
      type: 'character',
      kind: 'leader',
      state: 'idle',
      expression: 'excited',
      facingAngle: 'three_quarter_left',
      armPose: 'pointing_forward',
      flagCode: 'ITA',
      uniformColor: PAPAL_IVORY,
      tieColor: PAPAL_PURPLE,
      helmetStyle: 'crown',
      hairStyle: 'short',
      hairColor: '#CBD5E1',
      mustache: true,
      zIndex: 15,
      x: 368,
      y: 748,
      scale: 2.85,
      visible: false,
    },
    {
      id: 'prop-scroll-roman-citizen',
      type: 'prop',
      kind: 'samurai_rome_scroll',
      variant: 'roman_citizen',
      text: 'ROMAN CITIZEN · 1615',
      zIndex: 29,
      x: 256,
      y: 416,
      scale: 1.15,
      visible: false,
    },

    // =========================================================================
    // ACT V (38.21–47.80s): Outdoor Japanese Coastal Gate (JAPAN · 1620)
    // =========================================================================
    {
      id: 'bd-japan-gate',
      type: 'backdrop',
      kind: 'battlefield',
      wallFlagCode: 'JPN',
      wallLabel: 'JAPAN · 1620',
      showMoon: false,
      zIndex: 2,
      x: 0,
      y: 0,
      visible: false,
    },
    {
      id: 'char-hasekura-japan',
      type: 'character',
      kind: 'leader',
      state: 'marching',
      expression: 'excited',
      facingAngle: 'side_right',
      armPose: 'running_pump',
      flagCode: 'JPN',
      uniformColor: SAMURAI_CRIMSON,
      tieColor: TOKENS.colors.statYellow,
      helmetStyle: 'none',
      hairStyle: 'slick',
      hairColor: TOKENS.colors.hairDark,
      isSpeaking: false,
      zIndex: 16,
      x: -45,
      y: 750,
      scale: 2.85,
      visible: false,
    },
    {
      id: 'char-shogunate-guard',
      type: 'character',
      kind: 'soldier',
      state: 'idle',
      expression: 'angry',
      facingAngle: 'three_quarter_left',
      armPose: 'hands_on_hips',
      flagCode: 'JPN',
      uniformColor: SHOGUNATE_NAVY,
      helmetStyle: 'none',
      squadCount: 1,
      zIndex: 15,
      x: 398,
      y: 746,
      scale: 2.85,
      visible: false,
    },
    {
      id: 'prop-scroll-returning',
      type: 'prop',
      kind: 'samurai_rome_scroll',
      variant: 'roman_citizen',
      text: 'ROMAN CITIZEN · 1615',
      zIndex: 26,
      x: 222,
      y: 552,
      scale: 0.72,
      rotate: -8,
      visible: false,
    },
    {
      id: 'prop-sign-sakoku-closed',
      type: 'prop',
      kind: 'samurai_rome_scroll',
      variant: 'sakoku_closed',
      text: 'JAPAN CLOSED! · 1620',
      zIndex: 30,
      x: 306,
      y: 738,
      scale: 1.38,
      visible: false,
    },
    {
      id: 'prop-censor-slam-puff',
      type: 'prop',
      kind: 'censor_patch',
      variant: 'blur_splat',
      color: TOKENS.colors.censorFrost,
      zIndex: 31,
      x: 320,
      y: 610,
      scale: 1.15,
      visible: false,
    },
    {
      id: 'prop-stamp-sakoku',
      type: 'prop',
      kind: 'stamp_banner',
      variant: 'red_stamp',
      text: 'BORDERS LOCKED!',
      zIndex: 32,
      x: 248,
      y: 230,
      scale: 0.9,
      rotate: -6,
      visible: false,
    },
  ],

  timeline: [
    // --- Act I: Japan & Pacific Launch Map ---
    {
      nodeId: 'map-japan-pacific',
      keyframes: [
        { time: 0, visible: true, hold: true, arrowProgressById: { 'arrow-pacific-launch': 0.06 } },
        { time: 0.35, arrowProgressById: { 'arrow-pacific-launch': 0.08 }, easing: 'easeInOutCubic' },
        { time: 6.4, arrowProgressById: { 'arrow-pacific-launch': 0.98 } },
        { time: 9.03, visible: false, hold: true },
      ],
    },
    {
      nodeId: 'prop-galleon-pacific',
      keyframes: [
        { time: 0, visible: true, x: 170, y: 720, scale: 1.38, easing: 'easeOutCubic' },
        { time: 2.2, x: 215, y: 710, scale: 1.48, easing: 'easeInOutCubic' },
        { time: 8.6, x: 318, y: 690, scale: 1.52 },
        { time: 9.03, visible: false, hold: true },
      ],
    },
    {
      nodeId: 'prop-pill-two-oceans',
      keyframes: [
        { time: 0, visible: false, hold: true },
        { time: 5.2, visible: true, scale: 0.2, easing: 'easeOutBack' },
        { time: 5.55, scale: 0.92, hold: true },
        { time: 9.03, visible: false, hold: true },
      ],
    },
    {
      nodeId: 'prop-stamp-japan-rome',
      keyframes: [
        { time: 0, visible: false, hold: true },
        { time: 7.55, visible: true, scale: 1.55, easing: 'easeOutBack' },
        { time: 7.85, scale: 0.88, hold: true },
        { time: 9.03, visible: false, hold: true },
      ],
    },

    // --- Act II: Sendai Castle Diplomatic Hall ---
    {
      nodeId: 'bd-sendai-hall',
      keyframes: [
        { time: 0, visible: false, hold: true },
        { time: 9.03, visible: true, hold: true },
        { time: 18.56, visible: false, hold: true },
      ],
    },
    {
      nodeId: 'char-masamune',
      keyframes: [
        { time: 0, visible: false, hold: true },
        { time: 9.03, visible: true, x: 136, y: 748, facingAngle: 'three_quarter_right', armPose: 'hands_on_hips', expression: 'determined', headTilt: 0, hold: true },
        { time: 11.1, leftArmPose: 'hands_on_hips', rightArmPose: 'pointing_up', expression: 'smug', headTilt: 5, hold: true },
        { time: 13.7, armPose: 'hands_on_hips', expression: 'excited', headTilt: -4, hold: true },
        { time: 18.56, visible: false, hold: true },
      ],
    },
    {
      nodeId: 'char-hasekura-sendai',
      keyframes: [
        { time: 0, visible: false, hold: true },
        { time: 9.03, visible: true, x: 565, y: 748, state: 'marching', facingAngle: 'side_left', armPose: 'running_pump', expression: 'determined', easing: 'easeOutCubic' },
        // Explicit stop-on-arrival slightly before arrival settle
        { time: 10.45, x: 368, y: 748, state: 'idle', armPose: 'salute', facingAngle: 'three_quarter_left', expression: 'determined', easing: 'easeOutCubic' },
        { time: 10.62, x: 358, y: 748, state: 'idle', armPose: 'salute', facingAngle: 'three_quarter_left', expression: 'determined', hold: true },
        { time: 13.4, leftArmPose: 'relaxed', rightArmPose: 'holding_paper', expression: 'excited', headTilt: -5, hold: true },
        { time: 16.4, armPose: 'pointing_up', facingAngle: 'front', expression: 'smug', headTilt: 4, hold: true },
        { time: 18.56, visible: false, hold: true },
      ],
    },
    {
      nodeId: 'prop-galleon-sendai',
      keyframes: [
        { time: 0, visible: false, hold: true },
        { time: 13.9, visible: true, scale: 0.25, easing: 'easeOutBack' },
        { time: 14.3, scale: 1.05, hold: true },
        { time: 18.56, visible: false, hold: true },
      ],
    },
    {
      nodeId: 'prop-stat-180-crew',
      keyframes: [
        { time: 0, visible: false, hold: true },
        { time: 16.95, visible: true, scale: 0.2, easing: 'easeOutBack' },
        { time: 17.25, scale: 0.72, hold: true },
        { time: 18.56, visible: false, hold: true },
      ],
    },

    // --- Act III: Two-Ocean Journey Map (Acapulco -> Madrid -> Rome) ---
    {
      nodeId: 'map-mexico-spain-rome',
      keyframes: [
        {
          time: 0,
          visible: false,
          hold: true,
        },
        {
          time: 18.56,
          visible: true,
          centerLat: 22.0,
          centerLon: -95.0,
          zoom: 3.6,
          arrowProgressById: {
            'arrow-pacific-in': 0.05,
            'arrow-mexico-madrid': 0.0,
            'arrow-madrid-rome': 0.0,
          },
          hold: true,
        },
        {
          time: 18.7,
          centerLat: 22.0,
          centerLon: -95.0,
          zoom: 3.6,
          arrowProgressById: {
            'arrow-pacific-in': 0.08,
            'arrow-mexico-madrid': 0.0,
            'arrow-madrid-rome': 0.0,
          },
          easing: 'easeInOutCubic',
        },
        {
          time: 21.3,
          centerLat: 22.0,
          centerLon: -95.0,
          zoom: 3.6,
          arrowProgressById: {
            'arrow-pacific-in': 1.0,
            'arrow-mexico-madrid': 0.04,
            'arrow-madrid-rome': 0.0,
          },
          easing: 'easeInOutCubic',
        },
        {
          time: 24.9,
          centerLat: 31.5,
          centerLon: -38.5,
          zoom: 2.32,
          arrowProgressById: {
            'arrow-pacific-in': 1.0,
            'arrow-mexico-madrid': 0.96,
            'arrow-madrid-rome': 0.0,
          },
          easing: 'easeInOutCubic',
        },
        {
          time: 25.7,
          centerLat: 40.6,
          centerLon: 3.8,
          zoom: 6.0,
          arrowProgressById: {
            'arrow-pacific-in': 1.0,
            'arrow-mexico-madrid': 1.0,
            'arrow-madrid-rome': 0.1,
          },
          easing: 'easeOutCubic',
        },
        {
          time: 28.45,
          centerLat: 40.6,
          centerLon: 3.8,
          zoom: 6.0,
          arrowProgressById: {
            'arrow-pacific-in': 1.0,
            'arrow-mexico-madrid': 1.0,
            'arrow-madrid-rome': 1.0,
          },
        },
        { time: 29.09, visible: false, hold: true },
      ],
    },
    {
      nodeId: 'prop-galleon-atlantic',
      keyframes: [
        { time: 0, visible: false, hold: true },
        { time: 22.4, visible: true, x: 148, y: 665, scale: 0.9, easing: 'easeInOutCubic' },
        { time: 25.1, x: 325, y: 615, scale: 0.88 },
        { time: 25.35, visible: false, hold: true },
      ],
    },

    // --- Act IV: Vatican / Papal Diplomatic Hall (ROME · 1615) ---
    {
      nodeId: 'bd-rome-vatican',
      keyframes: [
        { time: 0, visible: false, hold: true },
        { time: 29.09, visible: true, hold: true },
        { time: 38.21, visible: false, hold: true },
      ],
    },
    {
      nodeId: 'char-roman-courtier',
      keyframes: [
        { time: 0, visible: false, hold: true },
        { time: 29.09, visible: true, x: 344, y: 750, state: 'idle', expression: 'shocked', facingAngle: 'front', armPose: 'frantic_wave', headTilt: -8, isSpeaking: false, hold: true },
        // Exact 8 FPS mouth sync window for vo-courtier (29.15 - 32.66s)
        { time: 29.15, state: 'talking', expression: 'shocked', armPose: 'frantic_wave', headTilt: -8, isSpeaking: true, hold: true },
        { time: 31.15, state: 'talking', expression: 'excited', armPose: 'pointing_up', headTilt: 7, isSpeaking: true, hold: true },
        { time: 32.66, state: 'idle', expression: 'excited', armPose: 'pointing_up', headTilt: 5, isSpeaking: false, hold: true },
        { time: 32.72, visible: false, hold: true },
      ],
    },
    {
      nodeId: 'char-hasekura-rome',
      keyframes: [
        { time: 0, visible: false, hold: true },
        { time: 29.09, visible: true, x: 140, y: 748, facingAngle: 'three_quarter_right', armPose: 'salute', expression: 'smug', headTilt: 0, hold: true },
        { time: 32.72, visible: true, x: 136, y: 748, facingAngle: 'three_quarter_right', leftArmPose: 'hands_on_hips', rightArmPose: 'salute', expression: 'excited', headTilt: -4, hold: true },
        { time: 35.2, armPose: 'pointing_up', expression: 'smug', headTilt: 6, hold: true },
        { time: 38.21, visible: false, hold: true },
      ],
    },
    {
      nodeId: 'char-pope-paul',
      keyframes: [
        { time: 0, visible: false, hold: true },
        { time: 32.72, visible: true, x: 378, y: 748, facingAngle: 'three_quarter_left', leftArmPose: 'relaxed_out', rightArmPose: 'pointing_up', expression: 'excited', headTilt: -4, hold: true },
        { time: 35.2, armPose: 'pointing_up', expression: 'smug', headTilt: 4, hold: true },
        { time: 38.21, visible: false, hold: true },
      ],
    },
    {
      nodeId: 'prop-scroll-roman-citizen',
      keyframes: [
        { time: 0, visible: false, hold: true },
        { time: 34.4, visible: true, scale: 0.2, easing: 'easeOutBack' },
        { time: 34.8, scale: 1.15, hold: true },
        { time: 38.21, visible: false, hold: true },
      ],
    },

    // --- Act V: Outdoor Japanese Coastal Gate (JAPAN · 1620) ---
    {
      nodeId: 'bd-japan-gate',
      keyframes: [
        { time: 0, visible: false, hold: true },
        { time: 38.21, visible: true, hold: true },
      ],
    },
    {
      nodeId: 'char-hasekura-japan',
      keyframes: [
        { time: 0, visible: false, hold: true },
        { time: 38.21, visible: true, x: -45, y: 750, state: 'marching', facingAngle: 'side_right', armPose: 'running_pump', expression: 'excited', isSpeaking: false, easing: 'easeOutCubic' },
        // Explicit stop-on-arrival cleanly before settling at x = 148
        { time: 39.65, x: 140, y: 750, state: 'idle', facingAngle: 'three_quarter_right', armPose: 'pointing_up', expression: 'excited', easing: 'easeOutCubic' },
        { time: 39.8, x: 148, y: 750, state: 'idle', facingAngle: 'three_quarter_right', armPose: 'pointing_up', expression: 'excited', hold: true },
        // Recoils when "JAPAN CLOSED!" sign slams down at 41.85s
        { time: 41.9, state: 'idle', facingAngle: 'three_quarter_right', armPose: 'frantic_wave', expression: 'shocked', headTilt: -9, hold: true },
        // Comedic close-up punchline! Exact 8 FPS mouth sync for vo-hasekura (43.57 - 47.25s)
        { time: 43.52, state: 'idle', facingAngle: 'front', armPose: 'shrug', expression: 'deadpan_squint', headTilt: 9, isSpeaking: false, hold: true },
        { time: 43.57, state: 'talking', facingAngle: 'front', armPose: 'shrug', expression: 'deadpan_squint', headTilt: 9, isSpeaking: true, hold: true },
        { time: 45.45, state: 'talking', facingAngle: 'front', leftArmPose: 'facepalm', rightArmPose: 'shrug', expression: 'facepalm_groan', headTilt: -10, isSpeaking: true, hold: true },
        { time: 47.25, state: 'idle', facingAngle: 'front', leftArmPose: 'facepalm', rightArmPose: 'shrug', expression: 'facepalm_groan', headTilt: -10, isSpeaking: false, hold: true },
      ],
    },
    {
      nodeId: 'char-shogunate-guard',
      keyframes: [
        { time: 0, visible: false, hold: true },
        { time: 38.21, visible: true, x: 398, y: 746, facingAngle: 'three_quarter_left', armPose: 'hands_on_hips', expression: 'deadpan_squint', hold: true },
        { time: 41.85, leftArmPose: 'pointing_forward', rightArmPose: 'hands_on_hips', expression: 'angry', headTilt: 5, hold: true },
        { time: 43.52, visible: false, hold: true },
      ],
    },
    {
      nodeId: 'prop-scroll-returning',
      keyframes: [
        { time: 0, visible: false, hold: true },
        { time: 39.8, visible: true, x: 208, y: 552, scale: 0.72, rotate: -8, hold: true },
        { time: 41.85, visible: false, hold: true },
      ],
    },
    {
      nodeId: 'prop-sign-sakoku-closed',
      keyframes: [
        { time: 0, visible: false, hold: true },
        { time: 41.85, visible: true, x: 306, y: 510, scale: 1.45, easing: 'easeOutBack' },
        { time: 42.15, x: 306, y: 738, scale: 1.38, hold: true },
        { time: 43.52, visible: false, hold: true },
      ],
    },
    {
      nodeId: 'prop-censor-slam-puff',
      keyframes: [
        { time: 0, visible: false, hold: true },
        { time: 41.85, visible: true, scale: 0.55, opacity: 0.95, easing: 'easeOutCubic' },
        { time: 42.35, scale: 1.25, opacity: 0.0 },
        { time: 42.4, visible: false, hold: true },
      ],
    },
    {
      nodeId: 'prop-stamp-sakoku',
      keyframes: [
        { time: 0, visible: false, hold: true },
        { time: 42.05, visible: true, scale: 1.55, easing: 'easeOutBack' },
        { time: 42.35, scale: 0.9, hold: true },
        { time: 43.52, visible: false, hold: true },
      ],
    },
  ],

  // Strict safe camera bounds: |x| <= 270*(1 - 1/zoom), |y| <= 480*(1 - 1/zoom)
  camera: [
    // Act I: subtle Pacific map drift
    { time: 0, x: 0, y: 0, zoom: 1.0, easing: 'easeInOutCubic' },
    { time: 8.8, x: 0, y: 0, zoom: 1.07, hold: true },
    // Act II: Sendai Castle wide -> subtle launch punch-in (max |x|=52.2, |y|=92.9 at zoom 1.24)
    { time: 9.03, x: 0, y: 0, zoom: 1.0, hold: true },
    { time: 14.0, x: 36, y: 12, zoom: 1.24, hold: true },
    // Act III: Full-frame dynamic Mercator map
    { time: 18.56, x: 0, y: 0, zoom: 1.0, hold: true },
    // Act IV: Comedic Roman Courtier close-up (zoom 1.72 -> max |x|=113, |y|=200; head at (344, 479))
    { time: 29.09, x: 74, y: 20, zoom: 1.72, hold: true },
    // Wide Vatican Hall for Pope Paul V & Honorary Citizenship scroll
    { time: 32.72, x: 0, y: 0, zoom: 1.0, hold: true },
    // Act V: Outdoor Japanese Coastal Gate wide -> Hasekura deadpan/facepalm close-up
    { time: 38.21, x: 0, y: 0, zoom: 1.0, hold: true },
    // Close-up on Hasekura (zoom 1.85 -> max |x|=124.05, |y|=220.5; head at (148, 479))
    { time: 43.52, x: -120, y: 18, zoom: 1.85, hold: true },
  ],

  audioCues: [
    // Act I: Pacific launch & map stamps
    { time: 0.12, freq: 520, duration: 0.36, kind: 'whoosh' },
    { time: 5.2, freq: 520, duration: 0.16, kind: 'pop' },
    { time: 7.55, freq: 112, duration: 0.34, kind: 'stamp_slam' },
    // Act II: Sendai Castle cut, galleon reveal & 180 crew counter
    { time: 9.03, freq: 540, duration: 0.32, kind: 'whoosh' },
    { time: 13.9, freq: 490, duration: 0.18, kind: 'pop' },
    { time: 16.95, freq: 540, duration: 0.16, kind: 'pop' },
    // Act III: Transoceanic map cut, Pacific landing, Atlantic cross, Rome march
    { time: 18.56, freq: 520, duration: 0.36, kind: 'whoosh' },
    { time: 21.25, freq: 500, duration: 0.16, kind: 'pop' },
    { time: 25.4, freq: 560, duration: 0.34, kind: 'whoosh' },
    { time: 27.6, freq: 195, duration: 0.56, kind: 'march_snare' },
    // Act IV: Roman courtier gasp cut, Pope welcome & Roman citizenship scroll fanfare
    { time: 29.09, freq: 480, duration: 0.16, kind: 'pop' },
    { time: 32.72, freq: 520, duration: 0.3, kind: 'whoosh' },
    { time: 35.15, freq: 1600, duration: 0.32, kind: 'paper_rustle' },
    { time: 35.4, freq: 293.66, duration: 0.85, kind: 'victory_brass' },
    // Act V: 1620 Japan gate cut, dramatic sakoku border slam, comedic close-up snap
    { time: 38.21, freq: 110, duration: 0.65, kind: 'tension_pulse' },
    { time: 41.85, freq: 105, duration: 0.36, kind: 'stamp_slam' },
    { time: 41.9, freq: 92, duration: 0.55, kind: 'artillery_boom' },
    { time: 42.05, freq: 118, duration: 0.34, kind: 'stamp_slam' },
    { time: 43.52, freq: 460, duration: 0.16, kind: 'pop' },
  ],

  audioClips: [
    {
      id: 'bgm-samurai-rome',
      src: '/audio/samurai-rome-bgm.wav',
      startTime: 0,
      duration: 47.8,
      volume: 0.23,
      label: 'Samurai to Rome 5-Act Score',
    },
    {
      id: 'vo-beat1',
      src: '/audio/samurai-rome-beat1.wav',
      startTime: 0.14,
      duration: 8.83,
      volume: 0.98,
      label: 'Narrator · 1613 Hook',
    },
    {
      id: 'vo-beat2',
      src: '/audio/samurai-rome-beat2.wav',
      startTime: 9.09,
      duration: 9.41,
      volume: 0.98,
      label: 'Narrator · Date Masamune & San Juan Bautista',
    },
    {
      id: 'vo-beat3',
      src: '/audio/samurai-rome-beat3.wav',
      startTime: 18.62,
      duration: 10.41,
      volume: 0.98,
      label: 'Narrator · Acapulco, Madrid & Rome Voyage',
    },
    {
      id: 'vo-courtier',
      src: '/audio/samurai-rome-courtier.wav',
      startTime: 29.15,
      duration: 3.51,
      volume: 1.0,
      label: 'Roman Courtier · Vatican Reaction',
    },
    {
      id: 'vo-beat5',
      src: '/audio/samurai-rome-beat5.wav',
      startTime: 32.78,
      duration: 10.67,
      volume: 0.98,
      label: 'Narrator · Pope Paul V & Sakoku Twist',
    },
    {
      id: 'vo-hasekura',
      src: '/audio/samurai-rome-hasekura.wav',
      startTime: 43.57,
      duration: 3.68,
      volume: 1.0,
      label: 'Hasekura Tsunenaga · 1620 Punchline',
    },
  ],
};
