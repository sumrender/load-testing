// K6_WEB_DASHBOARD=true K6_WEB_DASHBOARD_EXPORT=report.html k6 run script.js
import http from 'k6/http';
import { Counter } from 'k6/metrics';

// New custom counters for tracking specific metrics
const failedRequestsCount = new Counter('failed_requests');
const getBookByIdCount = new Counter('get_book_by_id_requests');
const getBooksPaginatedCount = new Counter('get_books_paginated_requests');
const postBookCount = new Counter('post_book_requests');

export const options = {
  stages: [
    { duration: '1m', target: 400 }, 
    { duration: '10m', target: 100 }, 
    { duration: '1m', target: 200 }, 
    { duration: '5m', target: 200 },
    { duration: '5m', target: 0 }, 
  ],
  thresholds: {
  },
};

const BASE_URL = 'https://books-crud-api-app.azurewebsites.net';
const HEADERS_COMMON = {
  'accept': 'application/json',
};

export default function () {
  // 1. POST new book first
  const currentYear = new Date().getFullYear();
  const postPayload = JSON.stringify({
    title: `Test Book ${Date.now()}`,
    description: 'A test book created during load testing',
    author: 'Test Author',
    isbn: `978-${Math.floor(Math.random() * 999999999)}`,
    publisher: 'Test Publisher',
    publicationYear: currentYear - Math.floor(Math.random() * 10), // Random year in last 10 years
    pageCount: Math.floor(Math.random() * 500) + 100, // 100-600 pages
    genre: 'Fiction',
    language: 'English',
    price: Math.floor(Math.random() * 50) + 10, // $10-$60
    isAvailable: true,
    coverImageUrl: 'https://via.placeholder.com/300x400',
  });

  const postBookResponse = http.post(`${BASE_URL}/api/Books`, postPayload, {
    headers: {
      ...HEADERS_COMMON,
      'Content-Type': 'application/json',
    },
  });

  postBookCount.add(1);

  if(postBookResponse.status !== 201) {
    failedRequestsCount.add(1);
  }

  
  
  // 2. GET 50 books
  const getBooksPaginatedResponse = http.get(`${BASE_URL}/api/Books?skip=0&take=50`, {
    headers: HEADERS_COMMON,
  });

  getBooksPaginatedCount.add(1);

  if (getBooksPaginatedResponse.status !== 200) {
    failedRequestsCount.add(1);
  }

  // 3. Choose a random ID from the 50 books and get by ID
  let bookId = 'e1a73988-bba4-4cdb-b6fc-036092e00b8f'; // fallback ID
  if (getBooksPaginatedResponse.status === 200) {
    try {
      const responseBody = getBooksPaginatedResponse.json();
      // The API returns PaginatedResponseDto with a 'data' property containing the books
      const books = responseBody.data || [];
      if (books.length > 0) {
        const randomIndex = Math.floor(Math.random() * books.length);
        bookId = books[randomIndex].Id || bookId; // Note: C# property is 'Id' (capital I)
      }
    } catch (e) {
      console.log('Error parsing books response:', e);
    }
  }

  const getBookResponse = http.get(`${BASE_URL}/api/Books/${bookId}`, {
    headers: HEADERS_COMMON,
  });

  getBookByIdCount.add(1);

  if (getBookResponse.status !== 200) {
    failedRequestsCount.add(1);
  }
} 