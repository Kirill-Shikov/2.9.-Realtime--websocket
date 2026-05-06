const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Название книги обязательно']
  },
  description: {
    type: String,
    default: ''
  },
  authors: {
    type: String,
    required: [true, 'Автор(ы) обязательны']
  },
  favorite: {
    type: Boolean,
    default: false
  },
  fileCover: {
    type: String,
    default: ''
  },
  fileName: {
    type: String,
    default: ''
  },
  fileBook: {
    type: String,
    default: ''
  }
}, {
  timestamps: true,
  toJSON: {
    transform: (doc, ret) => {
      ret.id = ret._id;
      delete ret._id;
      delete ret.__v;
      return ret;
    }
  }
});

module.exports = mongoose.model('Book', bookSchema);