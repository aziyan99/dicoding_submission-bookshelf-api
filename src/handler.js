const { nanoid } = require('nanoid');
const books = require('./books');

/**
 * Add a new book.
 *
 * @param {Object} req - The request object.
 * @param {Object} req.body - The body of the request.
 * @param {string} req.body.name - The name of the book.
 * @param {number} req.body.year - The year the book was published.
 * @param {string} req.body.author - The author of the book.
 * @param {string} req.body.summary - A summary of the book.
 * @param {string} req.body.publisher - The publisher of the book.
 * @param {number} req.body.pageCount - The total number of pages in the book.
 * @param {number} req.body.readPage - The number of pages read so far.
 * @param {boolean} req.body.reading - Whether the book is currently being read.
 * @param {Object} res - The response object.
 * @returns {Object} The JSON response indicating success or failure.
 */
const addBookHandler = (req, res) => {
  const {
    name, year, author, summary, publisher, pageCount, readPage, reading,
  } = req.body;

  if (!name) {
    return res.status(400).json({
      status: 'fail',
      message: 'Gagal menambahkan buku. Mohon isi nama buku',
    });
  }

  if (readPage > pageCount) {
    return res.status(400).json({
      status: 'fail',
      message: 'Gagal menambahkan buku. readPage tidak boleh lebih besar dari pageCount',
    });
  }

  const id = nanoid(16);
  const finished = pageCount === readPage;
  const insertedAt = new Date().toISOString();
  const updatedAt = insertedAt;

  const newBook = {
    id,
    name,
    year,
    author,
    summary,
    publisher,
    pageCount,
    readPage,
    finished,
    reading,
    insertedAt,
    updatedAt,
  };

  books.push(newBook);

  const isSuccess = books.filter((book) => book.id === id).length > 0;

  if (isSuccess) {
    return res.status(201).json({
      status: 'success',
      message: 'Buku berhasil ditambahkan',
      data: {
        bookId: id,
      },
    });
  }

  return res.status(500).json({
    status: 'error',
    message: 'Buku gagal ditambahkan',
  });
};

/**
 * Get all books and filter by name, reading status, and finished status.
 *
 * @param {Object} req - The request object.
 * @param {Object} req.query - The query string parameters.
 * @param {string} [req.query.name] - Filter books by name (case-insensitive).
 * @param {string} [req.query.reading] - Filter books by reading status ('0' or '1').
 * @param {string} [req.query.finished] - Filter books by finished status ('0' or '1').
 * @param {Object} res - The response object.
 * @returns {Object} The JSON response containing the list of books.
 */
const getAllBooksHandler = (req, res) => {
  const { name, reading, finished } = req.query;

  let filteredBooks = books;

  if (name) {
    filteredBooks = filteredBooks.filter((book) =>
      book.name.toLowerCase().includes(name.toLowerCase())
    );
  }

  if (reading) {
    filteredBooks = filteredBooks.filter((book) =>
      book.reading === (reading === '1')
    );
  }

  if (finished) {
    filteredBooks = filteredBooks.filter((book) =>
      book.finished === (finished === '1')
    );
  }

  const responseBooks = filteredBooks.map((book) => ({
    id: book.id,
    name: book.name,
    publisher: book.publisher,
  }));

  return res.status(200).json({
    status: 'success',
    data: {
      books: responseBooks,
    },
  });
};

/**
 * Get a specific book by its ID.
 *
 * @param {Object} req - The request object.
 * @param {Object} req.params - The route parameters.
 * @param {string} req.params.bookId - The ID of the book to retrieve.
 * @param {Object} res - The response object.
 * @returns {Object} The JSON response containing the book details or an error message.
 */
const getBookByIdHandler = (req, res) => {
  const { bookId } = req.params;

  const book = books.find((b) => b.id === bookId);

  if (!book) {
    return res.status(404).json({
      status: 'fail',
      message: 'Buku tidak ditemukan',
    });
  }

  return res.status(200).json({
    status: 'success',
    data: {
      book,
    },
  });
};

/**
 * Update a book by its ID.
 *
 * @param {Object} req - The request object.
 * @param {Object} req.params - The route parameters.
 * @param {string} req.params.bookId - The ID of the book to update.
 * @param {Object} req.body - The body of the request containing updated book details.
 * @param {string} req.body.name - The new name of the book.
 * @param {number} req.body.year - The new year the book was published.
 * @param {string} req.body.author - The new author of the book.
 * @param {string} req.body.summary - A new summary of the book.
 * @param {string} req.body.publisher - The new publisher of the book.
 * @param {number} req.body.pageCount - The new total number of pages in the book.
 * @param {number} req.body.readPage - The new number of pages read so far.
 * @param {boolean} req.body.reading - Whether the book is currently being read.
 * @param {Object} res - The response object.
 * @returns {Object} The JSON response indicating success or failure.
 */
const editBookByIdHandler = (req, res) => {
  const { bookId } = req.params;
  const {
    name, year, author, summary, publisher, pageCount, readPage, reading,
  } = req.body;

  if (!name) {
    return res.status(400).json({
      status: 'fail',
      message: 'Gagal memperbarui buku. Mohon isi nama buku',
    });
  }

  if (readPage > pageCount) {
    return res.status(400).json({
      status: 'fail',
      message: 'Gagal memperbarui buku. readPage tidak boleh lebih besar dari pageCount',
    });
  }

  const index = books.findIndex((book) => book.id === bookId);

  if (index !== -1) {
    books[index] = {
      ...books[index],
      name,
      year,
      author,
      summary,
      publisher,
      pageCount,
      readPage,
      reading,
      finished: pageCount === readPage,
      updatedAt: new Date().toISOString(),
    };

    return res.status(200).json({
      status: 'success',
      message: 'Buku berhasil diperbarui',
    });
  }

  return res.status(404).json({
    status: 'fail',
    message: 'Gagal memperbarui buku. Id tidak ditemukan',
  });
};

/**
 * Delete a book by its ID.
 *
 * @param {Object} req - The request object.
 * @param {Object} req.params - The route parameters.
 * @param {string} req.params.bookId - The ID of the book to delete.
 * @param {Object} res - The response object.
 * @returns {Object} The JSON response indicating success or failure.
 */
const deleteBookByIdHandler = (req, res) => {
  const { bookId } = req.params;

  const index = books.findIndex((book) => book.id === bookId);

  if (index !== -1) {
    books.splice(index, 1);
    return res.status(200).json({
      status: 'success',
      message: 'Buku berhasil dihapus',
    });
  }

  return res.status(404).json({
    status: 'fail',
    message: 'Buku gagal dihapus. Id tidak ditemukan',
  });
};

module.exports = {
  addBookHandler,
  getAllBooksHandler,
  getBookByIdHandler,
  editBookByIdHandler,
  deleteBookByIdHandler,
};
