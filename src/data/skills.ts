export const SKILLS = {
  'c-plus-plus': { en: 'C++', vi: 'C++' },
  'computer-vision': { en: 'Computer Vision', vi: 'Thị Giác Máy Tính' },
  'html-css-javascript': { en: 'HTML, CSS, & JavaScript', vi: 'HTML, CSS và JavaScript' },
  'machine-learning': { en: 'Machine Learning', vi: 'Học Máy' },
  python: { en: 'Python', vi: 'Python' },
  r: { en: 'R', vi: 'R' },
  'remote-sensing': { en: 'Remote Sensing', vi: 'Viễn Thám' },
  sql: { en: 'SQL', vi: 'SQL' },
  'cloud-computing': { en: 'Cloud Computing', vi: 'Điện Toán Đám Mây' },
} as const;

export type SkillId = keyof typeof SKILLS;
export const SKILL_IDS = Object.keys(SKILLS) as [SkillId, ...SkillId[]];
