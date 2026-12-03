// Site-wide feature flags, available in every template as `features.*`.
//
// room: the private room offer – the room section on the home page, the room
// entries in the FAQ, and the copy that mentions it (SEO descriptions, the
// availability line, the contact text, the JSON-LD price range). It stays off
// until the collective has agreed to free the room.
//
// spaces: the darkroom and the workshop room in the basement – their page
// (/en/spaces/, /de/spaces/, not built at all while this is off, see
// .eleventy.js), the pointer to it on the home and events pages, the FAQ
// entries marked `spaces: true`, and their lines in the JSON-LD and llms.txt.
// It stays off until the collective has agreed to rent them out.
//
// Flip one by changing its default below and committing, or preview it without
// committing anything:
//   SHOW_ROOM=true yarn start
//   SHOW_SPACES=true yarn build
const fromEnv = (name, fallback) =>
  process.env[name] === undefined ? fallback : process.env[name] === 'true';

module.exports = {
  room: fromEnv('SHOW_ROOM', false),
  spaces: fromEnv('SHOW_SPACES', false),
};
