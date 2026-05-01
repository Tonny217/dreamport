# DreamPort Backend API

Node.js/Express REST API for DreamPort platform.

## Quick Start

```bash
npm install
cp .env.example .env
# Edit .env with your credentials
npm run seed
npm run dev
```

## API Documentation

### Authentication
All protected endpoints require `Authorization: Bearer <token>` header.

### Response Format
```json
{
  "success": true,
  "data": { ... },
  "pagination": { "page": 1, "limit": 10, "total": 50 }
}
```

### Error Format
```json
{
  "success": false,
  "message": "Error description"
}
```

## Models

### User
```javascript
{
  name: String,
  email: String,
  password: String (hashed),
  role: ['candidate', 'admin'],
  phone: String,
  dateOfBirth: Date,
  educationLevel: String,
  fieldOfInterest: String,
  preferredCountries: [String],
  experienceLevel: String,
  bio: String,
  documents: [{
    name: String,
    url: String,
    publicId: String,
    type: String,
    uploadedAt: Date
  }],
  profileCompletion: Number,
  isActive: Boolean,
  lastLogin: Date
}
```

## Scripts

- `npm run dev` - Development with nodemon
- `npm start` - Production
- `npm run seed` - Seed database with sample data

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| PORT | No | Server port (default: 5000) |
| MONGODB_URI | Yes | MongoDB connection string |
| JWT_SECRET | Yes | Secret for JWT signing |
| JWT_EXPIRE | No | Token expiry (default: 7d) |
| CLOUDINARY_CLOUD_NAME | Yes | Cloudinary cloud name |
| CLOUDINARY_API_KEY | Yes | Cloudinary API key |
| CLOUDINARY_API_SECRET | Yes | Cloudinary API secret |
| SMTP_HOST | No | SMTP host (default: smtp.gmail.com) |
| SMTP_PORT | No | SMTP port (default: 587) |
| SMTP_USER | Yes | Email username |
| SMTP_PASS | Yes | Email password/app password |
| ADMIN_EMAIL | No | Default admin email |
| ADMIN_PASSWORD | No | Default admin password |

## License

MIT
"# dreamport-backend" 
