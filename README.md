# GenderClass - Gender Classifier API

A Node.js + Express service that exposes one endpoint:

- GET /api/classify?name={name}

The endpoint calls the Genderize API, transforms the response, and returns a standardized payload.

## Setup

Requirements:
- Node.js 18+

Install dependencies:

```bash
npm install
```

Run server:

```bash
npm run start
```

Development mode:

```bash
npm run dev
```

Default port is 8080. Override with PORT environment variable.

## Endpoint

### Classify Name

Request:

```http
GET /api/classify?name=john
```

Success response (200):

```json
{
  "status": "success",
  "data": {
    "name": "john",
    "gender": "male",
    "probability": 0.99,
    "sample_size": 1234,
    "is_confident": true,
    "processed_at": "2026-04-01T12:00:00.000Z"
  }
}
```

Error response format (all errors):

```json
{
  "status": "error",
  "message": "<error message>"
}
```

## Validation and Error Behavior

- 400 Bad Request: missing or empty name query parameter
- 422 Unprocessable Entity: invalid name type (non-string input)
- 422 Unprocessable Entity: no prediction available from Genderize
- 502 Bad Gateway: upstream request/response failure
- 500 Internal Server Error: unexpected server failure

No prediction case returns:

```json
{
  "status": "error",
  "message": "No prediction available for the provided name"
}
```

## cURL Examples

Success:

```bash
curl "http://localhost:8080/api/classify?name=john"
```

Missing name (400):

```bash
curl "http://localhost:8080/api/classify"
```

Empty name (400):

```bash
curl "http://localhost:8080/api/classify?name=   "
```

## Notes

- CORS is enabled with Access-Control-Allow-Origin: *
- processed_at is generated at request time in UTC ISO 8601 format
- is_confident is true only when:
  - probability >= 0.7
  - sample_size >= 100
