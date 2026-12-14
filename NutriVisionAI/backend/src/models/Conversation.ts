import {Schema, Types, model, type InferSchemaType} from 'mongoose';
import {toJSONTransform} from './shared.js';

const conversationSchema = new Schema(
  {
    user: {type: Types.ObjectId, ref: 'User', required: true},
    title: {type: String, trim: true, maxlength: 120, default: 'New conversation'},
    lastMessageAt: {type: Date, default: () => new Date()},
    lastMessagePreview: {type: String, maxlength: 200},
    messageCount: {type: Number, min: 0, default: 0},
    archived: {type: Boolean, default: false},
  },
  {timestamps: true, toJSON: toJSONTransform()},
);

conversationSchema.index({user: 1, archived: 1, lastMessageAt: -1});

export type Conversation = InferSchemaType<typeof conversationSchema>;
export const ConversationModel = model('Conversation', conversationSchema);
