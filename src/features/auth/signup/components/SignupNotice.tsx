import { Link } from "react-router-dom";

interface SignupNoticeProps {
  title: string;
  description?: string;
  onRetry?: () => void;
}

/** 신청서를 작성할 수 없는 상태(모집 없음, 조회 실패)를 안내한다. */
export default function SignupNotice({ title, description, onRetry }: SignupNoticeProps) {
  return (
    <div role="status" className="px-5 md:px-10 lg:px-16 py-12">
      <h2 className="text-xl md:text-2xl font-bold break-keep">{title}</h2>
      {description && (
        <p className="mt-2 text-base text-black/70 leading-relaxed break-keep">{description}</p>
      )}
      <div className="mt-8 flex flex-wrap gap-3">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="px-6 py-3 bg-black text-white font-bold text-sm hover:bg-black/85 transition-colors"
          >
            다시 시도
          </button>
        )}
        <Link
          to="/"
          className="px-6 py-3 border border-black/30 font-bold text-sm hover:bg-black/5 transition-colors"
        >
          홈으로 가기
        </Link>
      </div>
    </div>
  );
}
