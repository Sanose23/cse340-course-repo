import { randomBytes, timingSafeEqual } from 'node:crypto';

const getVolunteerToken = (req) => {
  req.session.volunteerToken ??= randomBytes(32).toString('hex');
  return req.session.volunteerToken;
};

const isVolunteerToken = (value) => typeof value === 'string' && /^[0-9a-f]{64}$/.test(value);

const requireVolunteerToken = (req, res, next) => {
  const expected = req.session.volunteerToken;
  const submitted = req.body?.volunteerToken;
  if (isVolunteerToken(expected) && isVolunteerToken(submitted)
    && timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(submitted, 'hex'))) {
    return next();
  }
  return res.status(403).render('errors/403', { title: 'Form could not be verified', currentPath: req.path });
};

export { getVolunteerToken, requireVolunteerToken };
