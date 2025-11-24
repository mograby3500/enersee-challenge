## ENERSEE Challenge

This repository contains the code for the ENERSEE Challenge, which includes a backend API and a frontend application. The challenge focuses on energy consumption data management and visualization.

### Project Structure
- `backend/`: Contains the FastAPI backend code, including domain logic, data access, and API views.
- `frontend/`: Contains the React frontend code, including components, pages, and styles.

### Setup Instructions
1. Clone the repository:
   ```bash
   git clone https://github.com/your-username/enersee-challenge.git
    cd enerseee-challenge
    ```
2. Create a `.env` file in the `backend/` directory with the necessary environment variables.
3. Build and run the Docker containers:
4. ```bash
   docker-compose up --build
   ```
5. Access the backend API at `http://localhost:8001` and the frontend application at `http://localhost:3000`.


### Technologies Used
- **Backend**: FastAPI
- **Frontend**: React
- **Database**: ClickHouse
- **Containerization**: Docker, Docker Compose
- **API Documentation**: Swagger

### SWAGGER is available at
- `http://localhost:8001/docs`
