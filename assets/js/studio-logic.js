/* ============================================================
   PROMPT STUDIO: what makes sense for each subject.
   A "focus" is what the photo is about. It decides which angles, shot sizes,
   lenses, depth, layouts and materials are offered.
   The place decides the setting (studio, inside, outside), which decides the light.
   Angle: [value, when, elevation°, azimuth°, special]
   Shot:  [value, when, distance in subject units, look height as share of the subject, forced elevation°]
   Lens:  [value, when, field of view°]
   ============================================================ */
const FX_NAME = { person: 'People', product: 'Product', building: 'Building', car: 'Car', vehicle: 'Vehicle', room: 'Interior', food: 'Food', device: 'Device', flat: 'Flat lay', place: 'Landscape' };
const FX_ICON = { person: 'users', product: 'package', building: 'building-2', car: 'car', vehicle: 'truck', room: 'sofa', food: 'utensils', device: 'smartphone', flat: 'layout-grid', place: 'mountain' };
const FX = {
  person: {
    angles: [
      ['eye level', 'Honest and neutral. The safe choice for people.', 0, 0],
      ['three-quarter view', 'Body turned a little. Natural and flattering.', 2, 35],
      ['profile', 'Side view. Calm, thoughtful, graphic.', 0, 90],
      ['low angle', 'Makes them strong and big. Leaders, athletes.', -22, 15],
      ['high angle', 'Makes them small, calm or sweet. Kids, cosy moments.', 30, 15],
      ['over the shoulder', 'Puts the viewer in the talk.', 0, 0, 'ots'],
      ['from behind', 'We see what they see. Travel, mystery.', 5, 170],
      ["bird's eye view", 'Straight down on the person. Graphic, unusual.', 86, 0],
      ["worm's eye view", 'From the floor. Heroic and dramatic.', -55, 10],
      ['Dutch angle', 'Tilted frame. Tension, sport, street.', 0, 20, 'dutch'],
      ['top-down flat lay', 'Straight down on hands and a desk.', 88, 0, 'desk']
    ],
    shots: [
      ['extreme close-up', 'One detail: eyes, hands, a stitch.', 0.38, 0.95],
      ['close-up', 'The face. Emotion and detail.', 0.75, 0.94],
      ['medium close-up', 'Chest up. The best default for people.', 1.25, 0.85],
      ['medium shot', 'Waist up. Hands at work.', 1.9, 0.76],
      ['cowboy shot', 'Mid-thigh up. A confident stance.', 2.5, 0.68],
      ['full body', 'The whole person. Fashion, posture.', 3.6, 0.56],
      ['wide shot', 'The person in the place.', 6, 0.56],
      ['extreme wide shot', 'A tiny person in a big place.', 11, 0.5],
      ['aerial view', 'From high above. Scale and pattern.', 7, 0.35, 60]
    ],
    lenses: [['24mm wide', 'Rooms and groups. Bends faces up close.', 74], ['35mm documentary', 'Real life. Person and place together.', 54], ['50mm natural', 'Like the human eye. Safe default.', 40], ['85mm portrait', 'Flattering faces, soft background.', 24], ['135mm telephoto', 'From far away. Flat and intimate.', 15], ['anamorphic', 'Wide cinema frame. Film look.', 42]],
    depth: [['shallow depth of field, f/1.8', 'Subject sharp, background melts.'], ['soft background, f/2.8', 'People in a place you can still read.'], ['f/4', 'A little background detail.'], ['deep focus, f/8', 'Everything sharp.']],
    layouts: ['rule of thirds', 'centred hero', 'strong diagonal', 'symmetry', 'frame within a frame', 'leading lines', 'negative space'],
    materials: []
  },
  product: {
    angles: [
      ['eye level', 'Straight at the product. Honest catalogue view.', 3, 0],
      ['three-quarter', 'Shows the front and one side. Gives depth.', 10, 35],
      ['45-degree', 'Looking down a little. Shows the top and the front.', 45, 20],
      ['low hero angle', 'From below. The product feels big and iconic.', -14, 15],
      ['side profile', 'Pure silhouette. Bottles, shoes, devices.', 2, 90],
      ['top-down flat lay', 'Straight down. Sets, kits, packaging.', 88, 0],
      ['Dutch angle', 'Tilted. Energy for bold offers.', 3, 20, 'dutch']
    ],
    shots: [
      ['macro detail', 'One texture: a drop, a stitch, a label edge.', 0.35, 0.88],
      ['close-up', 'The product fills the frame.', 0.75, 0.88],
      ['product hero', 'The whole product with air around it.', 1.3, 0.85],
      ['product in context', 'The product in its place, with props.', 2.6, 0.7],
      ['wide set', 'The full set. Space for text.', 4.5, 0.6]
    ],
    lenses: [['50mm natural', 'True shape. Safe default.', 40], ['85mm portrait', 'Clean lines, soft background.', 24], ['100mm macro', 'Tiny details and textures.', 20], ['probe lens', 'A tiny lens close to the product. Wide but intimate.', 62], ['24mm wide', 'Shows the whole set around the product.', 74], ['135mm telephoto', 'Flat, graphic, no distortion.', 15]],
    depth: [['soft background, f/2.8', 'The product pops, set goes soft.'], ['f/5.6, label sharp', 'The whole product sharp.'], ['deep focus, f/11, focus stacked', 'Front to back sharp. Catalogue.']],
    layouts: ['centred hero', 'rule of thirds', 'negative space', 'strong diagonal', 'hero product with props', 'product on a plinth', 'repeating pattern'],
    materials: ['travertine', 'brushed brass', 'matte ceramic', 'frosted glass', 'linen', 'raw concrete', 'walnut', 'coloured acrylic']
  },
  building: {
    angles: [
      ['street level', 'As people see it. Honest and grounded.', 3, 25],
      ['low angle', 'Looking up. Strong and tall.', -18, 25],
      ["worm's eye view", 'Straight up the facade. Dramatic towers.', -60, 10],
      ['high angle', 'From a nearby building. Shows the roof and the street.', 25, 30],
      ['drone 45-degree', 'From the air at an angle. Building plus context.', 45, 35],
      ['drone top-down', 'Straight down. Roofs, pools, patterns.', 88, 0],
      ['one-point frontal', 'Straight at the facade. Calm symmetry.', 3, 0],
      ['two-point corner view', 'From a corner. Two sides, real volume.', 5, 45]
    ],
    shots: [
      ['facade detail', 'A pattern, a material, a window.', 0.35, 0.6],
      ['entrance close-up', 'The door and the arrival.', 0.6, 0.12],
      ['full building', 'The whole building, top to bottom.', 1.9, 0.5],
      ['building in its street', 'With the street, cars and trees around.', 3.2, 0.35],
      ['wide establishing shot', 'The building in its area.', 5, 0.3],
      ['aerial view', 'From the sky. Site and surroundings.', 4, 0.3, 55],
      ['skyline', 'From far away, part of the city.', 8, 0.4, 6]
    ],
    lenses: [['16mm ultra wide', 'Big spaces up close. Watch the edges.', 96], ['24mm tilt-shift', 'Wide with straight vertical lines. The architecture standard.', 74], ['35mm documentary', 'Natural view of the street.', 54], ['50mm natural', 'Less distortion, calm.', 40], ['85mm compressed', 'Flattens layers. Facade patterns.', 24], ['200mm telephoto', 'From far away. Stacks the city.', 10]],
    depth: [['deep focus, f/8', 'Everything sharp. The default.'], ['f/11, edge to edge sharp', 'Maximum detail.'], ['tilt-shift miniature', 'A toy-town look from above.']],
    layouts: ['symmetry', 'leading lines', 'rule of thirds', 'lots of sky', 'frame within a frame', 'reflection in water or glass', 'small human for scale'],
    materials: ['glass curtain wall', 'travertine cladding', 'white plaster', 'sandstone', 'perforated metal screen', 'raw concrete', 'wooden louvres']
  },
  car: {
    angles: [
      ['front three-quarter', 'The classic car view. Face and side.', 6, 35],
      ['rear three-quarter', 'Back and side. Lights and stance.', 6, 145],
      ['side profile', 'The full silhouette. Design and length.', 3, 90],
      ['front head-on', 'Straight at the face. Bold and graphic.', 3, 0],
      ['low angle', 'From the ground. Wide and powerful.', -10, 30],
      ['high angle', 'From above. Shows the roof and the lines.', 30, 35],
      ['drone top-down', 'Straight down on the car and the road.', 88, 0],
      ['interior from the back seat', 'Inside, looking forward over the driver.', 0, 0, 'interior']
    ],
    shots: [
      ['detail close-up', 'A headlight, a badge, the stitching.', 0.3, 0.55],
      ['wheel close-up', 'The wheel and the tyre.', 0.45, 0.25],
      ['full car', 'The whole car with some air around it.', 1.8, 0.45],
      ['car in the landscape', 'Small car, big place.', 4, 0.4],
      ['aerial view', 'From above with the road.', 4, 0.3, 60],
      ['interior wide', 'The cabin from inside.', 0.6, 0.7, null, 'interior']
    ],
    lenses: [['24mm wide', 'Close and dynamic. Interiors.', 74], ['35mm documentary', 'Natural, a little drama.', 54], ['50mm natural', 'True proportions.', 40], ['85mm portrait', 'Clean lines, soft background.', 24], ['100mm macro', 'Details: stitching, badges, lights.', 20], ['135mm telephoto', 'Compressed, sleek.', 15], ['200mm telephoto', 'Car on the road from far away.', 10]],
    depth: [['soft background, f/2.8', 'Car sharp, place soft.'], ['f/5.6', 'Car and road both readable.'], ['deep focus, f/8', 'Everything sharp.']],
    layouts: ['rule of thirds', 'leading lines', 'centred hero', 'negative space', 'strong diagonal'],
    materials: ['gloss paint', 'matte paint', 'pearl white paint', 'carbon fibre', 'brushed aluminium', 'leather']
  },
  vehicle: {
    angles: [
      ['front three-quarter', 'Face and side of the vehicle.', 6, 35],
      ['side profile', 'The full length. Branding and size.', 3, 90],
      ['low angle', 'From the ground. Big and reliable.', -10, 30],
      ['high angle', 'From above. Shows the load and the yard.', 30, 35],
      ['follow from behind', 'Behind it on the road. Movement.', 8, 180],
      ['drone top-down', 'Straight down. Fleets and patterns.', 88, 0]
    ],
    shots: [
      ['detail close-up', 'A wheel, a door, a handle.', 0.35, 0.5],
      ['full vehicle', 'The whole vehicle.', 1.6, 0.45],
      ['vehicle on the road', 'With the road and the place.', 3.2, 0.35],
      ['fleet wide', 'Many vehicles, one system.', 5.5, 0.3],
      ['aerial view', 'From the sky.', 4, 0.3, 60]
    ],
    lenses: [['24mm wide', 'Close and big.', 74], ['35mm documentary', 'Natural.', 54], ['50mm natural', 'True proportions.', 40], ['85mm portrait', 'Clean and calm.', 24], ['200mm telephoto', 'On the road, from far away.', 10]],
    depth: [['f/5.6', 'Vehicle and place readable.'], ['deep focus, f/8', 'Everything sharp.'], ['soft background, f/2.8', 'Vehicle pops.']],
    layouts: ['rule of thirds', 'leading lines', 'repeating pattern', 'centred hero', 'negative space'],
    materials: ['clean white paint', 'brushed steel', 'brand colour wrap', 'rubber and metal']
  },
  room: {
    angles: [
      ['eye level', 'Chest height, like walking in.', 2, 20],
      ['one-point straight-on', 'Straight at the back wall. Calm symmetry.', 2, 0],
      ['two-point corner view', 'From a corner. Shows the volume.', 5, 40],
      ['high corner', 'From high in a corner. The whole layout.', 30, 40],
      ['low angle', 'Low to the floor. Furniture feels grand.', -8, 20],
      ['top-down plan', 'Straight down. A real floor plan.', 88, 0],
      ['through the doorway', 'From the next room. Frame within a frame.', 2, 8]
    ],
    shots: [
      ['detail vignette', 'A corner: a chair, a lamp, a book.', 0.6, 0.4],
      ['corner view', 'One part of the room.', 1.6, 0.45],
      ['full room', 'The whole room.', 2.4, 0.45],
      ['wide architectural', 'The space and its light.', 3.2, 0.5]
    ],
    lenses: [['16mm ultra wide', 'Small rooms look big. Watch the edges.', 96], ['24mm tilt-shift', 'Wide with straight walls. The interior standard.', 74], ['35mm documentary', 'Natural and lived-in.', 54], ['50mm natural', 'Details and vignettes.', 40]],
    depth: [['deep focus, f/8', 'The whole room sharp.'], ['f/11, edge to edge sharp', 'Maximum detail.'], ['soft background, f/2.8', 'For vignettes.']],
    layouts: ['one-point symmetry', 'rule of thirds', 'frame within a frame', 'leading lines', 'negative space'],
    materials: ['travertine', 'walnut', 'linen', 'boucle', 'brushed brass', 'raw concrete', 'marble']
  },
  food: {
    angles: [
      ["45-degree diner's view", 'How you see it at the table.', 45, 0],
      ['eye level', 'Tall food: burgers, drinks, layers.', 3, 0],
      ['top-down flat lay', 'Straight down. Flat dishes and spreads.', 88, 0],
      ['low hero angle', 'From below. The dish feels big.', -8, 10],
      ['three-quarter', 'A little to the side. Depth and steam.', 20, 35],
      ['close side', 'From the side, very close. Layers and texture.', 5, 90]
    ],
    shots: [
      ['macro texture', 'Crumbs, steam, a drop of sauce.', 0.3, 0.92],
      ['close-up', 'The dish fills the frame.', 0.65, 0.92],
      ['hero shot', 'One dish with a little air.', 1.2, 0.9],
      ['table spread', 'The whole table and the hands.', 2.2, 0.85],
      ['overhead feast', 'Many dishes from above.', 2, 0.9, 88]
    ],
    lenses: [['35mm documentary', 'The table and the people.', 54], ['50mm natural', 'True shape. Safe default.', 40], ['85mm portrait', 'One dish, soft background.', 24], ['100mm macro', 'Textures and drops.', 20]],
    depth: [['shallow depth of field, f/1.8', 'One bite sharp.'], ['soft background, f/2.8', 'The dish pops.'], ['f/5.6', 'The whole plate sharp.'], ['deep focus, f/8', 'For flat lays.']],
    layouts: ['centred hero', 'rule of thirds', 'grid of dishes', 'strong diagonal', 'negative space'],
    materials: ['marble', 'walnut', 'linen', 'matte ceramic', 'slate', 'brushed brass']
  },
  device: {
    angles: [
      ['eye level', 'Straight at the screen. Clear and simple.', 2, 0],
      ['45-degree', 'From above at an angle. Desk view.', 45, 15],
      ['top-down flat lay', 'Straight down. Desk setups.', 88, 0],
      ['over the shoulder', 'From behind the user, looking at the screen.', 30, 8],
      ['low angle', 'From the desk. The device feels big.', -10, 15],
      ['side profile', 'Thin edges and design.', 3, 90]
    ],
    shots: [
      ['screen detail', 'A part of the screen or a button.', 0.35, 0.93],
      ['device close-up', 'The device fills the frame.', 0.8, 0.9],
      ['device on desk', 'The device and the desk.', 1.6, 0.85],
      ['workspace wide', 'The whole workspace.', 3.4, 0.7]
    ],
    lenses: [['35mm documentary', 'Natural workspace.', 54], ['50mm natural', 'True shape.', 40], ['85mm portrait', 'Clean, soft background.', 24], ['100mm macro', 'Ports, buttons, textures.', 20]],
    depth: [['soft background, f/2.8', 'Device pops.'], ['f/5.6', 'Device and desk sharp.'], ['deep focus, f/8', 'Everything sharp.']],
    layouts: ['rule of thirds', 'centred hero', 'negative space', 'strong diagonal'],
    materials: ['brushed aluminium', 'frosted glass', 'walnut', 'matte ceramic', 'linen']
  },
  flat: {
    angles: [['top-down flat lay', 'Straight down on a surface.', 88, 0], ['straight-on front', 'Straight at a wall or a poster.', 3, 0]],
    shots: [['flat lay overview', 'The whole arrangement.', 1.6, 0.85], ['close-up', 'Part of the arrangement.', 0.7, 0.85], ['detail', 'One object.', 0.35, 0.85]],
    lenses: [['35mm documentary', 'More of the surface.', 54], ['50mm natural', 'No distortion. Default.', 40]],
    depth: [['deep focus, f/8', 'Everything sharp.'], ['f/5.6', 'A little softness at the edges.']],
    layouts: ['grid layout', 'knolling, neatly arranged', 'centred hero', 'negative space', 'repeating pattern'],
    materials: ['linen', 'paper', 'walnut', 'travertine', 'raw concrete']
  },
  place: {
    angles: [
      ['eye level', 'Standing in the place.', 2, 0],
      ['low angle', 'Close to the ground. Big sky.', -8, 0],
      ['high angle', 'From a hill. Shows the land.', 25, 0],
      ['drone 45-degree', 'From the air at an angle.', 45, 20],
      ['drone top-down', 'Straight down. Patterns and colour.', 88, 0]
    ],
    shots: [
      ['detail', 'Sand, rock, water texture.', 0.4, 0.3],
      ['medium view', 'One part of the place.', 1.5, 0.4],
      ['wide landscape', 'The whole view.', 3.5, 0.4],
      ['panorama', 'Very wide, horizon line.', 6, 0.4, 4],
      ['aerial view', 'From high above.', 4, 0.3, 60]
    ],
    lenses: [['16mm ultra wide', 'Huge sky and land.', 96], ['24mm wide', 'Wide and natural.', 74], ['35mm documentary', 'As you see it.', 54], ['85mm compressed', 'Layers of hills.', 24], ['200mm telephoto', 'Far details, stacked layers.', 10]],
    depth: [['deep focus, f/8', 'Everything sharp.'], ['f/11, edge to edge sharp', 'Maximum detail.']],
    layouts: ['rule of thirds', 'lots of sky', 'leading lines', 'small human for scale', 'symmetry'],
    materials: []
  }
};

/* light depends on the setting the place creates. P = people only, O = objects only.
   [value, when, colour, intensity, ambient, tag] */
const LX = {
  outdoor: {
    Natural: [
      ['golden hour', 'Warm and soft, long shadows. Lifestyle, real estate.', 0xffb070, 1.7, 0.55],
      ['blue hour', 'Cool calm after sunset. Architecture, city.', 0x8fb0ff, 0.7, 0.6],
      ['overcast soft light', 'No harsh shadows. Real and even.', 0xf2f5f8, 0.8, 1.35],
      ['hard noon sun', 'Strong short shadows. Bold and graphic.', 0xfff6e8, 2.1, 0.85],
      ['harsh desert sun', 'Bright, dry, real Gulf daylight.', 0xfff1d6, 2.2, 0.9],
      ['dappled shade', 'Light through trees or a pergola.', 0xf6f1dc, 1.2, 0.8],
      ['after rain', 'Wet ground, reflections, clean air.', 0xdfe8f2, 0.9, 1.0],
      ['sunrise haze', 'Soft warm haze, gentle start of the day.', 0xffc79a, 1.2, 0.8]
    ],
    Mood: [
      ['night city lights', 'Street lights and windows. Urban night.', 0xffc58a, 1.0, 0.35],
      ['lit windows at dusk', 'Warm windows, deep blue sky. The real estate classic.', 0xffc58a, 1.0, 0.55],
      ['moonlight', 'Cold and quiet night.', 0xa8c0ff, 0.8, 0.35],
      ['neon spill', 'Coloured signs. Streetwear, nightlife.', 0xff4fb0, 1.5, 0.5],
      ['stadium floodlights', 'Hard white light from high masts.', 0xffffff, 2.0, 0.45]
    ]
  },
  indoor: {
    Natural: [
      ['window light', 'Soft and directional. The default inside.', 0xffffff, 1.4, 1.0],
      ['overcast through windows', 'Even and calm. Clinics, offices.', 0xf2f5f8, 0.9, 1.3],
      ['sun through blinds', 'Stripes of light. Morning mood.', 0xfff1d6, 1.8, 0.7],
      ['golden hour through window', 'Warm low sun across the room.', 0xffb070, 1.6, 0.6]
    ],
    Studio: [
      ['softbox', 'Clean and even. Portraits and products.', 0xffffff, 1.4, 1.0],
      ['rim light', 'Outlines the subject. Dark sets.', 0xffffff, 1.9, 0.4],
      ['butterfly light', 'Beauty and glamour faces.', 0xffffff, 1.5, 0.9, 'P'],
      ['Rembrandt light', 'Drama and character portraits.', 0xfff4e6, 1.6, 0.5, 'P'],
      ['gobo shadows', 'Patterned shadows. Editorial mood.', 0xfff4e6, 1.6, 0.6]
    ],
    Mood: [
      ['practical lamps', 'Lamps in the shot. Homes at night.', 0xffc58a, 1.1, 0.5],
      ['candlelit', 'Intimate and warm. Dining, Ramadan.', 0xff9040, 1.3, 0.3],
      ['low key', 'Dark and premium.', 0xffffff, 1.9, 0.22],
      ['high key', 'Bright and clean. Health, kids, stores.', 0xffffff, 1.2, 1.6],
      ['neon spill', 'Coloured light. Gaming, nightlife.', 0xff4fb0, 1.5, 0.5]
    ]
  },
  studio: {
    Studio: [
      ['softbox', 'Clean and even. The safe studio default.', 0xffffff, 1.4, 1.0],
      ['strip light', 'A long thin highlight. Bottles, cars, glass.', 0xffffff, 1.7, 0.6],
      ['rim light', 'Outlines the subject on dark.', 0xffffff, 1.9, 0.4],
      ['butterfly light', 'Beauty and glamour faces.', 0xffffff, 1.5, 0.9, 'P'],
      ['Rembrandt light', 'Drama and character portraits.', 0xfff4e6, 1.6, 0.5, 'P'],
      ['clamshell', 'Smooth beauty light. Skincare faces.', 0xffffff, 1.4, 1.1, 'P'],
      ['gobo shadows', 'Window or leaf shadows on the set.', 0xfff4e6, 1.6, 0.6],
      ['light table from below', 'Glowing from underneath. Glass, liquids.', 0xffffff, 1.2, 1.4, 'O'],
      ['hard flash', 'Raw, punchy. Food, fashion, offers.', 0xffffff, 2.2, 0.7]
    ],
    Mood: [
      ['low key', 'Dark and premium. Fragrance, cars, jewellery.', 0xffffff, 1.9, 0.22],
      ['high key', 'White and bright. Health, beauty, kids.', 0xffffff, 1.2, 1.6],
      ['coloured gel', 'A coloured light on the set. Bold brands.', 0xff6a3d, 1.5, 0.5]
    ]
  }
};
/* direction of the light, per setting: [value, when, vector] */
const LDX = {
  outdoor: [
    ['sun from the left', 'Shape and texture from the side.', [-4, 3, 1]],
    ['sun from the right', 'Same, mirrored.', [4, 3, 1]],
    ['sun behind the subject', 'Glow and silhouette.', [0.3, 2.5, -5]],
    ['sun behind the camera', 'Flat, bright, full colour.', [0.4, 3, 5]],
    ['high sun overhead', 'Short shadows, midday.', [0.05, 6, 0.05]],
    ['long low sun', 'Long graphic shadows.', [-6, 1, 1.5]],
    ['warm light from the side', 'Street lamps, a fire, a window at night.', [3.5, 1.6, 1.5]],
    ['floodlights from above', 'Stadium or site lights.', [1, 6, 2]]
  ],
  indoor: [
    ['window light from the left', 'The realism default inside.', [-4, 2.2, 0.5]],
    ['window light from the right', 'Same, mirrored.', [4, 2.2, 0.5]],
    ['window behind the subject', 'Bright window, soft glow.', [0.3, 2, -4.5]],
    ['lamp beside the subject', 'Warm and close.', [1.5, 1.6, 1]],
    ['light from above', 'Ceiling light, even.', [0, 5, 0.2]],
    ['stage lights from the front', 'Bright on the speaker.', [0.5, 4, 5]],
    ['stage lights from behind', 'Glow behind, crowd in shadow.', [0, 4, -5]]
  ],
  studio: [
    ['side lit from left', 'Shape and texture. The studio default.', [-4, 3, 0.6]],
    ['side lit from right', 'Same, mirrored.', [4, 3, 0.6]],
    ['front soft light', 'Flat and friendly. Beauty, catalogue.', [0.4, 2.6, 5]],
    ['backlit', 'Glow and outline. Glass, hair, steam.', [0.3, 3, -5]],
    ['top light', 'From above. Drama or flat lays.', [0.05, 6, 0.05]],
    ['hard flash', 'From the camera. Raw and punchy.', [0.3, 1.6, 5]],
    ['long soft shadow', 'Low light, one long shadow.', [-6, 1.1, 1.5]]
  ]
};
const TX = {
  outdoor: ['early morning', 'morning', 'midday', 'afternoon', 'golden hour', 'blue hour', 'night'],
  indoor: ['early morning', 'morning', 'midday', 'afternoon', 'evening', 'night']
};
/* extra realism rules that switch on for each focus */
const RX = {
  building: ['verticals', 'Straight lines', 'Architecture: vertical lines stay vertical, walls are straight, windows line up, real glass reflections.'],
  room: ['roomlines', 'Room', 'Interior: straight verticals, real furniture sizes, a few lived-in details.'],
  product: ['label', 'Exact product', 'Product: keep the real shape, cap and label of the product, no invented text.'],
  car: ['carbody', 'Car body', 'Car: four correct wheels touching the ground, real reflections in the paint, no invented badges.'],
  vehicle: ['carbody', 'Vehicle', 'Vehicle: correct wheels touching the ground, real proportions, no invented logos.'],
  food: ['realfood', 'Real food', 'Food: real texture, crumbs, steam and a little mess, no glossy plastic look.'],
  device: ['screen', 'Screens', 'Device: screen blank or turned away, real reflections, correct edges and ports.'],
  flat: ['flatlay', 'Arrangement', 'Flat lay: everything lies flat on one surface, even light from above, real contact shadows.'],
  place: ['land', 'Real land', 'Landscape: real terrain and plants of the region, natural haze, no fantasy sky.']
};
/* who can be in the shot, per focus of the direction */
const PX = {
  person: [['one', 'One person'], ['two', 'Two people'], ['group', 'Small group']],
  object: [['none', 'No people'], ['hands', 'Hands only']],
  space: [['none', 'No people'], ['scale', 'Small figures for scale']]
};
const PX_KIND = f => f === 'person' ? 'person' : ['building', 'car', 'vehicle', 'room', 'place'].includes(f) ? 'space' : 'object';
/* generic places that fit each focus (shown under More) */
const PLX = {
  person: ['office', 'meeting room', 'home living room', 'home kitchen', 'clinic', 'classroom', 'café', 'restaurant', 'shop', 'street', 'rooftop', 'desert', 'beach', 'plain studio backdrop'],
  product: ['plain studio backdrop', 'colour paper sweep', 'stone surface', 'home kitchen', 'bathroom shelf', 'café', 'shop', 'hotel room'],
  building: ['street', 'rooftop', 'desert', 'beach', 'construction site', 'waterfront promenade', 'business district', 'new neighbourhood'],
  car: ['street', 'desert', 'car interior', 'mountain road', 'city tunnel', 'parking garage', 'beach', 'plain studio backdrop'],
  vehicle: ['street', 'warehouse', 'desert highway', 'construction site', 'port', 'loading dock'],
  room: ['home living room', 'home kitchen', 'hotel room', 'hotel lobby', 'office', 'meeting room', 'restaurant', 'bedroom'],
  food: ['restaurant', 'café', 'home kitchen', 'plain studio backdrop', 'dark wood table', 'outdoor picnic'],
  device: ['office', 'home living room', 'café', 'meeting room', 'plain studio backdrop', 'desk by a window'],
  flat: ['plain studio backdrop', 'colour paper sweep', 'wooden desk', 'stone surface'],
  place: ['desert', 'beach', 'mountain road', 'rooftop', 'waterfront promenade']
};
/* the setting a place creates */
function stSettingOf(place) {
  const p = (place || '').toLowerCase();
  if (/lobby|interior|corridor|inside|room\b|hall\b|majlis|counter|aisle|lounge|airport|tailoring|workshop|atrium|kitchen|bedroom|bathroom/.test(p)) return 'indoor';
  if (/studio|\bset\b|backdrop|sweep|paper|surface|poster|tray|screen|plinth|light table/.test(p)) return 'studio';
  if (/street|road|highway|desert|beach|rooftop|terrace|balcony|landscape|pitch|port|park|aerial|drone|skyline|tower|neighbourhood|waterfront|site|souk|garden|outdoor|city edge|exterior|facade|promenade|tunnel|stall|picnic|from above|alula|corniche|mountain|pool|court|stadium|doorstep|front door|playground|gate|camp|coast|village|dune|sand|cliff|field|farm|interchange|square|driveway|building|villa|district|solar|ripples|yard|courtyard|dock/.test(p)) return 'outdoor';
  return 'indoor';
}
