import toast from 'react-hot-toast';

export const zgToast = {
  success: (message: string) => toast.success(message),
  error: (message: string) => toast.error(message),
};
