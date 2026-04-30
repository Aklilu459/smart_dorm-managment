import axios from 'axios';

// API configuration and utilities
export const API_BASE_URL = 'http://localhost';
export const API_ENDPOINTS = {
  LOGIN: `${API_BASE_URL}/backend/login.php`,
  REGISTER_STUDENT: `${API_BASE_URL}/backend/register_student.php`,
  FORGOT_PASSWORD: `${API_BASE_URL}/backend/forgot_password.php`,
  RESET_PASSWORD: `${API_BASE_URL}/backend/reset_password.php`,
  VERIFY_RESET_TOKEN: `${API_BASE_URL}/backend/verify_reset_token.php`,
  ADMIN_STATS: `${API_BASE_URL}/backend/admin_stats.php`,
  LIST_STUDENTS: `${API_BASE_URL}/backend/list_students.php`,
  LIST_PROCTORS: `${API_BASE_URL}/backend/list_proctors.php`,
  LIST_BLOCKS: `${API_BASE_URL}/backend/list_blocks.php`,
  ADD_BLOCK: `${API_BASE_URL}/backend/add_block.php`,
  ADD_PROCTOR: `${API_BASE_URL}/backend/add_proctor.php`,
  UPDATE_PROCTOR_PROFILE: `${API_BASE_URL}/backend/update_proctor_profile.php`,
  ADD_PROCTOR_REPORT: `${API_BASE_URL}/backend/add_proctor_report.php`,
  LIST_FEEDBACK: `${API_BASE_URL}/backend/list_feedback.php`,
  RESPOND_FEEDBACK: `${API_BASE_URL}/backend/respond_feedback.php`,
  SEND_FEEDBACK: `${API_BASE_URL}/backend/send_feedback.php`,
  NOTIFICATIONS: `${API_BASE_URL}/backend/notifications.php`,
};

export const axiosInstance = axios.create({
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  timeout: 15000,
});

export const handleApiError = (error) => {
  console.error('API Error:', error);

  if (axios.isAxiosError(error)) {
    if (error.response) {
      return error.response.data?.error || `Server responded with status ${error.response.status}`;
    }
    if (error.request) {
      return 'No response from server. Confirm that the backend is running.';
    }
  }

  return error.message || 'Something went wrong. Please try again later.';
};

export const loginUser = (data) => axiosInstance.post(API_ENDPOINTS.LOGIN, data);
export const fetchStudents = () => axiosInstance.get(API_ENDPOINTS.LIST_STUDENTS);
export const addBlock = (data) => axiosInstance.post(API_ENDPOINTS.ADD_BLOCK, data);
export const registerStudent = (data) => axiosInstance.post(API_ENDPOINTS.REGISTER_STUDENT, data);
export const forgotPassword = (data) => axiosInstance.post(API_ENDPOINTS.FORGOT_PASSWORD, data);
export const resetPassword = (data) => axiosInstance.post(API_ENDPOINTS.RESET_PASSWORD, data);
export const listBlocks = () => axiosInstance.get(API_ENDPOINTS.LIST_BLOCKS);
export const addProctor = (data) => axiosInstance.post(API_ENDPOINTS.ADD_PROCTOR, data);
export const sendFeedback = (data) => axiosInstance.post(API_ENDPOINTS.SEND_FEEDBACK, data);
export const getNotifications = () => axiosInstance.get(API_ENDPOINTS.NOTIFICATIONS);
