import slugifyLib from 'slugify';

export const createSlug = (text: string): string => {
  return slugifyLib(text, {
    lower: true,
    strict: true,
    trim: true,
  });
};

export const createUniqueSlug = async (
  text: string,
  Model: any,
  existingId?: string
): Promise<string> => {
  let slug = createSlug(text);
  let counter = 1;
  let existingDoc = await Model.findOne({
    slug,
    ...(existingId ? { _id: { $ne: existingId } } : {}),
  });

  while (existingDoc) {
    slug = `${createSlug(text)}-${counter}`;
    existingDoc = await Model.findOne({
      slug,
      ...(existingId ? { _id: { $ne: existingId } } : {}),
    });
    counter++;
  }

  return slug;
};
