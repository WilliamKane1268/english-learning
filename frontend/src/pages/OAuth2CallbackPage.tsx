import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Loader2, AlertCircle, ArrowLeft } from 'lucide-react';
import Button from '@/components/common/Button';

export default function OAuth2CallbackPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { handleOAuthCallback } = useAuth();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const accessToken = searchParams.get('accessToken');
    const refreshToken = searchParams.get('refreshToken');

    if (!accessToken || !refreshToken) {
      setError('Không tìm thấy Access Token hoặc Refresh Token trong thông tin phản hồi từ Google.');
      return;
    }

    // Process tokens
    handleOAuthCallback(accessToken, refreshToken)
      .then(() => {
        // Clean URL parameters and navigate to Dashboard
        navigate('/', { replace: true });
      })
      .catch((err) => {
        console.error('OAuth callback processing failed:', err);
        setError('Xác thực thất bại hoặc tài khoản đã bị khóa. Vui lòng liên hệ quản trị viên.');
      });
  }, [searchParams, handleOAuthCallback, navigate]);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 px-4">
        <div className="max-w-md w-full bg-slate-800 border border-slate-700 rounded-3xl p-8 text-center shadow-2xl">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 mb-5">
            <AlertCircle className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">Đăng nhập không thành công</h2>
          <p className="text-sm text-slate-400 mb-6 leading-relaxed">{error}</p>
          <Button
            variant="primary"
            className="w-full justify-center"
            onClick={() => navigate('/login', { replace: true })}
          >
            <ArrowLeft className="w-4 h-4 mr-2" /> Quay lại trang Đăng nhập
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-900 text-slate-100">
      <div className="p-4 rounded-3xl bg-slate-800 border border-slate-700 shadow-2xl flex flex-col items-center max-w-sm w-full mx-4 py-10">
        <Loader2 className="w-10 h-10 text-indigo-500 animate-spin mb-4" />
        <h3 className="text-lg font-bold text-white mb-1">Đang xác thực thông tin</h3>
        <p className="text-xs text-slate-400 text-center px-4">
          Hệ thống đang đồng bộ dữ liệu hồ sơ và phân quyền tài khoản của bạn...
        </p>
      </div>
    </div>
  );
}
