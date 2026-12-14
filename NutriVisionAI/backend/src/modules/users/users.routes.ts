import {Router} from 'express';
import {z} from 'zod';
import {requireAuth} from '../../middleware/auth.js';
import {input, validate} from '../../middleware/validate.js';
import {UserModel} from '../../models/index.js';
import {AppError} from '../../utils/AppError.js';

export const usersRouter = Router();
usersRouter.use(requireAuth);

usersRouter.get('/me', async (req, res) => {
  const user = await UserModel.findById(req.auth!.userId);
  if (!user) throw AppError.notFound('User');
  res.json({user: user.toJSON()});
});

/** Basic account fields. Body stats and goals are set in onboarding (Phase 4). */
const updateMeBody = z
  .object({
    name: z.string().trim().min(1).max(80),
    timezone: z.string().max(64),
  })
  .partial()
  .strict();

usersRouter.patch('/me', validate({body: updateMeBody}), async (req, res) => {
  const body = input(req, 'body', updateMeBody);
  const user = await UserModel.findById(req.auth!.userId);
  if (!user) throw AppError.notFound('User');
  user.set(body);
  await user.save(); // runs the schema's timezone validator
  res.json({user: user.toJSON()});
});
