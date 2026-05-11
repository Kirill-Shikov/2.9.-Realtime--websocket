const Book = require('../models/Book');
const fs = require('fs');
const path = require('path');

class BookController {
  // получить все книги
  async getAllBooks(req, res) {
    try {
      const books = await Book.find();
      res.status(200).json(books);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // получить книгу по ID
  async getBookById(req, res) {
    try {
      const { id } = req.params;
      const book = await Book.findById(id);
      
      if (!book) {
        return res.status(404).json({ error: 'Книга не найдена' });
      }
      
      res.status(200).json(book);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // создать книгу
  async createBook(req, res) {
    try {
      const { title, description, authors, favorite, fileCover, fileName } = req.body;
      
      if (!title || !authors) {
        return res.status(400).json({ error: 'Не все обязательные поля заполнены' });
      }

      const fileBook = req.file ? req.file.path : '';

      const newBook = new Book({
        title,
        description: description || '',
        authors,
        favorite: favorite === 'true' || favorite === true,
        fileCover: fileCover || '',
        fileName: fileName || (req.file ? req.file.originalname : ''),
        fileBook
      });

      await newBook.save();
      
      res.status(201).json({
        _id: newBook._id,
        id: newBook._id,
        ...newBook.toJSON()
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // редактировать книгу
  async updateBook(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;
      
      if (req.file) {
        updateData.fileBook = req.file.path;
        updateData.fileName = req.file.originalname;
      }
      
      if (updateData.favorite !== undefined) {
        updateData.favorite = updateData.favorite === 'true' || updateData.favorite === true;
      }
      
      const updatedBook = await Book.findByIdAndUpdate(
        id,
        updateData,
        { new: true, runValidators: true }
      );
      
      if (!updatedBook) {
        return res.status(404).json({ error: 'Книга не найдена' });
      }
      
      res.status(200).json(updatedBook);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // удалить книгу
  async deleteBook(req, res) {
    try {
      const { id } = req.params;
      
      const book = await Book.findById(id);
      
      if (!book) {
        return res.status(404).json({ error: 'Книга не найдена' });
      }
      
      if (book.fileBook && fs.existsSync(book.fileBook)) {
        fs.unlinkSync(book.fileBook);
      }
      
      await Book.findByIdAndDelete(id);
      
      res.status(200).send('ok');
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // скачать файл книги
  async downloadBook(req, res) {
    try {
      const { id } = req.params;
      const book = await Book.findById(id);
      
      if (!book) {
        return res.status(404).json({ error: 'Книга не найдена' });
      }
      
      if (!book.fileBook || !book.fileBook.trim()) {
        return res.status(404).json({ error: 'Файл книги не найден' });
      }
      
      if (!fs.existsSync(book.fileBook)) {
        return res.status(404).json({ error: 'Файл книги отсутствует на сервере' });
      }
      
      res.download(book.fileBook, book.fileName || 'book.pdf', (err) => {
        if (err) {
          console.error('Ошибка при скачивании:', err);
          res.status(500).json({ error: 'Ошибка при скачивании файла' });
        }
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = new BookController();