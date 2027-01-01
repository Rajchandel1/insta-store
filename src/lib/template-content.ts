export type TemplateContent = Record<string, Record<string, string>>;

type TextField = {
  label: string;
  defaultText: string;
  maxLength: number;
  when?: 'noTagline' | 'hasAbout';
};

function field(label: string, defaultText: string, maxLength = 60, when?: TextField['when']): TextField {
  return { label, defaultText, maxLength, when };
}

export const templateTextFields: Record<string, Record<string, TextField>> = {
  coquette: {
    heroNote: field('Hero sticker', 'Just for you ♡', 28),
    heroDescription: field('Default introduction', 'For the things that make your heart a little happier.', 160, 'noTagline'),
    shopButton: field('Shop button', 'Explore collection', 28),
    coverCaption: field('Cover photo caption', 'Love at first sight.', 45),
    sceneNote: field('Handwritten note', 'Little things to love.', 38),
    ribbonFirst: field('Ribbon — first phrase', 'Made of little joys', 32),
    ribbonSecond: field('Ribbon — second phrase', 'Find your favourite', 32),
    ribbonThird: field('Ribbon — third phrase', 'Keep what you love', 32),
    collectionHeading: field('Collection heading', 'Things to fall for.', 55),
    collectionSubtitle: field('Collection subtitle', 'Your next favourite awaits ♡', 60),
    storyHeading: field('About heading', 'A little love letter.', 60, 'hasAbout'),
    storyPhotoCaption: field('About photograph caption', 'Something to treasure.', 45),
    signaturePrefix: field('Signature greeting', 'With love,', 30),
    footerNote: field('Footer note', 'With love, always.', 45)
  },
  editorial: {
    heroKicker: field('Cover label', 'THE COLLECTION', 45),
    heroDescription: field('Default introduction', 'Objects for a life well considered.', 120, 'noTagline'),
    shopButton: field('Shop button', 'Discover the collection ↗', 32),
    collectionHeading: field('Collection heading', 'The collection', 55),
    storyHeading: field('About heading', 'A NOTE FROM THE STUDIO', 50),
    coverLabel: field('Cover introduction label', 'THE CURRENT EDIT', 40),
    exploreLabel: field('Collection sidebar heading', 'EXPLORE', 24),
    storyBody: field('Default About description', 'We believe the things you choose should say something about you. This is our collection. Make it yours.', 160),
    footerNote: field('Footer note', 'THE END / A NEW BEGINNING', 60)
  },
  scrapbook: {
    heroKicker: field('Hero label', 'The collection moodboard', 40),
    heroDescription: field('Default introduction', 'A collection of things to discover, enjoy and make your own.', 160, 'noTagline'),
    shopButton: field('Shop button', 'Explore the collection', 28),
    coverCaption: field('Cover photo caption', 'From our collection', 40),
    sideNote: field('Photo annotation', 'Look a little closer', 32),
    boardCaption: field('Moodboard signature', 'little things, big feelings.', 45),
    collectionHeading: field('Collection heading', 'The good stuff.', 55),
    collectionSubtitle: field('Collection subtitle', 'Find something you love.', 60),
    storyHeading: field('About heading', 'A little note from us.', 60),
    collectionLabel: field('Collection section label', '01 / THE COLLECTION', 35),
    storyLabel: field('Story section label', '02 / THE STORY', 35),
    storySideLabel: field('Story annotation', 'BEHIND THE SHOP', 35),
    storyKicker: field('About introduction label', 'THE STORY', 30),
    storyBody: field('Default About description', 'Discover the collection and find something that feels like you.', 160),
    signaturePrefix: field('Signature greeting', 'With love,', 30),
    footerNote: field('Footer note', 'Until next time.', 45)
  },
  'pop-club': {
    heroTitle: field('Hero headline — first line', 'Good finds.', 18),
    heroTitleSecond: field('Hero headline — second line', 'Big energy.', 18),
    heroDescription: field('Default introduction', 'Find something that feels like you.', 160, 'noTagline'),
    shopButton: field('Shop button', 'Shop now', 28),
    coverCaption: field('Cover photo caption', 'Made to stand out.', 40),
    collageNote: field('Collage note', 'Find your own vibe.', 40),
    ribbonFirst: field('Ribbon — first phrase', 'Good finds', 26),
    ribbonSecond: field('Ribbon — second phrase', 'Good mood', 26),
    ribbonThird: field('Ribbon — third phrase', 'Do your own thing', 28),
    collectionHeading: field('Collection heading', 'The good stuff.', 48),
    storyHeading: field('About heading', 'Good things. Your own vibe.', 65),
    collectionLabel: field('Collection sticker', 'YOUR NEXT FAVOURITE', 35),
    posterFirst: field('Poster first phrase', 'Less ordinary.', 26),
    posterSecond: field('Poster second phrase', 'More you.', 26),
    storyLabel: field('About sticker', 'Meet the club', 30),
    storyBody: field('Default About description', 'Discover the pieces that speak to you. Make them part of your everyday.', 160),
    footerNote: field('Footer note', 'Good finds. Good moods. See you around.', 65)
  },
  botanical: {
    heroKicker: field('Hero label', 'The botanical collection', 45),
    heroDescription: field('Default introduction', 'Thoughtful little things for everyday life.', 160, 'noTagline'),
    shopButton: field('Shop button', 'Explore the collection', 28),
    coverCaption: field('Cover photo caption', 'A little beauty in the everyday.', 60),
    collectionHeading: field('Collection heading', 'The collection in bloom.', 60),
    collectionSubtitle: field('Collection subtitle', 'Find your favourites and explore the full collection.', 120),
    storyHeading: field('About heading', 'Good things grow with a little care.', 65),
    collectionLabel: field('Collection introduction label', 'Take a closer look', 40),
    storyKicker: field('About introduction label', 'THE STORY', 30),
    storyBody: field('Default About description', 'Discover the collection and find something that feels like you.', 160),
    signaturePrefix: field('Signature greeting', 'With love,', 30),
    footerNote: field('Footer note', 'A little beauty in the everyday.', 60)
  },
  showroom: {
    heroDescription: field('Default introduction', 'Find something that feels like you.', 160, 'noTagline'),
    shopButton: field('Shop button', 'Explore collection', 28),
    coverCaption: field('Exhibition caption', 'A different point of view.', 55),
    collectionHeading: field('Collection heading', 'The collection.', 55),
    storyHeading: field('About heading', 'Beyond the ordinary.', 60, 'hasAbout'),
    storyLabel: field('About introduction label', 'About us', 30),
    finaleHeading: field('Closing heading', 'Make it yours.', 50),
    finaleSubtitle: field('Closing subtitle', 'Find your next favourite.', 70),
    finaleButton: field('Closing button', 'Back to collection', 28)
  }
};

export function getTemplateField(theme: string, key: string): TextField | undefined {
  if (!Object.prototype.hasOwnProperty.call(templateTextFields, theme)) return undefined;
  const fields = templateTextFields[theme];
  return Object.prototype.hasOwnProperty.call(fields, key) ? fields[key] : undefined;
}

export function getTemplateText(content: TemplateContent | undefined, theme: string, key: string): string | undefined {
  const definition = getTemplateField(theme, key);
  if (!definition) return undefined;
  const value = content?.[theme]?.[key];
  return typeof value === 'string' && value.trim() ? value.trim() : definition.defaultText;
}

export function updateTemplateText(content: TemplateContent, theme: string, key: string, value: string): TemplateContent {
  const definition = getTemplateField(theme, key);
  if (!definition) return content;
  return {
    ...content,
    [theme]: { ...content[theme], [key]: value.slice(0, definition.maxLength) }
  };
}

export function resetTemplateText(content: TemplateContent, theme: string, key?: string): TemplateContent {
  const next = { ...content };
  if (key === undefined) {
    delete next[theme];
  } else {
    const fields = { ...next[theme] };
    delete fields[key];
    if (Object.keys(fields).length) next[theme] = fields;
    else delete next[theme];
  }
  return next;
}

export function compactTemplateContent(content: TemplateContent): TemplateContent {
  const result: TemplateContent = {};
  for (const [theme, values] of Object.entries(content)) {
    for (const [key, value] of Object.entries(values)) {
      const definition = getTemplateField(theme, key);
      if (!definition || typeof value !== 'string') continue;
      const text = value.trim().slice(0, definition.maxLength);
      if (text && text !== definition.defaultText) {
        result[theme] = { ...result[theme], [key]: text };
      }
    }
  }
  return result;
}
