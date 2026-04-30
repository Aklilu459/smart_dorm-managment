import axios from 'axios';

// API configuration and utilities
export const API_BASE_URL = '';
export const API_ENDPOINTS = {
  LOGIN: '/backend/login.php',
  REGISTER_STUDENT: '/backend/register_student.php',
  FORGOT_PASSWORD: '/backend/forgot_password.php',
  RESET_PASSWORD: '/backend/reset_password.php',
  VERIFY_RESET_TOKEN: '/backend/verify_reset_token.php',
  ADMIN_STATS: '/backend/admin_stats.php',
  LIST_STUDENTS: '/backend/list_students.php',
  LIST_PROCTORS: '/backend/list_proctors.php',
  LIST_BLOCKS: '/backend/list_blocks.php',
  ADD_BLOCK: '/backend/add_block.php',
  ADD_PROCTOR: '/backend/add_proctor.php',
  UPDATE_PROCTOR_PROFILE: '/backend/update_proctor_profile.php',
  ADD_PROCTOR_REPORT: '/backend/add_proctor_report.php',
  LIST_FEEDBACK: '/backend/list_feedback.php',
  RESPOND_FEEDBACK: '/backend/respond_feedback.php',
  SEND_FEEDBACK: '/backend/send_feedback.php',
  NOTIFICATIONS: '/backend/notifications.php',
};

export const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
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
      const responseData = error.response.data;
      const serverMessage = responseData?.error || responseData?.message;

      if (error.response.status === 403) {
        return serverMessage || 'Your account is pending admin approval. Please wait.';
      }

      return serverMessage || `Server responded with status ${error.response.status}`;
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
