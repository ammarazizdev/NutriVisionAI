import {Schema, Types, model, type InferSchemaType} from 'mongoose';

/**
 * Opaque refresh tokens, stored only as SHA-256 hashes. Tokens rotate on
 * every refresh; all tokens from one login share a `family`, so reuse of a
 * rotated token revokes the whole family (theft detection, Phase 3).
 */
const refreshTokenSchema = new Schema(
  {
    user: {type: Types.ObjectId, ref: 'User', required: true},
    tokenHash: {type: String, required: true},
    family: {type: String, required: true},
    expiresAt: {type: Date, required: true},
    revokedAt: {type: Date},
    revokedReason: {type: String, enum: ['rotated', 'logout', 'reuse_detected', 'password_changed']},
    replacedBy: {type: String},
    createdByIp: {type: String, maxlength: 64},
    userAgent: {type: String, maxlength: 512},
    lastUsedAt: {type: Date},
  },
  {timestamps: true},
);

refreshTokenSchema.index({tokenHash: 1}, {unique: true});
refreshTokenSchema.index({user: 1, family: 1});
// MongoDB deletes expired tokens automatically.
refreshTokenSchema.index({expiresAt: 1}, {expireAfterSeconds: 0});

export type RefreshToken = InferSchemaType<typeof refreshTokenSchema>;
export const RefreshTokenModel = model('RefreshToken', refreshTokenSchema);
