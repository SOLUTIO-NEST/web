import { useCallback, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { applicantService, recruitmentService } from "@/services/api";
import type { MainLanguage, RecruitmentResponseDto } from "@/services/types";
import { toast } from "@/components/ui/toastStore";
import { getErrorMessage } from "@/utils/error";
import SignupForm from "../components/SignupForm";
import FaqAccordion from "../components/FaqAccordion";
import SignupNotice from "../components/SignupNotice";

interface SignupFormData {
  email: string;
  password: string;
  name: string;
  department: string;
  studentId: string;
  phone: string;
  baekjoon: string;
  language: string;
  motivation?: string;
}

export default function SignupPage() {
  const [searchParams] = useSearchParams();
  const recruitmentIdParam = searchParams.get("recruitmentId");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [recruitments, setRecruitments] = useState<RecruitmentResponseDto[]>([]);
  const [activeRecruitment, setActiveRecruitment] = useState<RecruitmentResponseDto | null>(null);
  const [hasRecruitmentStep, setHasRecruitmentStep] = useState(false);
  const [loadingRecruitment, setLoadingRecruitment] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const navigate = useNavigate();

  const fetchActiveRecruitment = useCallback(async () => {
    setLoadingRecruitment(true);
    setLoadError(null);
    try {
      const list = await recruitmentService.getAll(0, 50);
      // enum 상태값이 'OPEN'인 모집 공고만 필터링
      const openRecruitments = list.filter((r) => r.status === "OPEN");
      setRecruitments(openRecruitments);

      if (recruitmentIdParam) {
        const targeted = openRecruitments.find((r) => String(r.id) === recruitmentIdParam);
        if (targeted) {
          setActiveRecruitment(targeted);
          setHasRecruitmentStep(false); // 특정 공고를 선택하고 들어왔으므로 3단계(01/03)로 시작
          return;
        }
      }

      if (openRecruitments.length === 1) {
        setActiveRecruitment(openRecruitments[0]);
        setHasRecruitmentStep(false); // 모집 중인 공고가 1개뿐이면 3단계(01/03)로 시작
      } else if (openRecruitments.length > 1) {
        setActiveRecruitment(openRecruitments[0]);
        setHasRecruitmentStep(true); // 모집 중인 공고가 여러 개면 4단계(01/04)로 시작
      } else {
        setActiveRecruitment(null);
        setHasRecruitmentStep(false);
      }
    } catch (err) {
      console.error("Failed to load recruitments for signup", err);
      setLoadError(getErrorMessage(err, "잠시 후 다시 시도해주세요."));
    } finally {
      setLoadingRecruitment(false);
    }
  }, [recruitmentIdParam]);

  useEffect(() => {
    fetchActiveRecruitment();
  }, [fetchActiveRecruitment]);

  /** 신청에 성공하면 true를 반환한다. */
  const handleSubmit = async (formData: SignupFormData): Promise<boolean> => {
    try {
      if (!activeRecruitment || activeRecruitment.status !== "OPEN") {
        toast.warning("현재 모집 진행 중인 공고가 없습니다.");
        return false;
      }

      await applicantService.apply({
        email: formData.email,
        password: formData.password,
        name: formData.name,
        department: formData.department,
        studentId: formData.studentId,
        phoneNumber: formData.phone,
        bojId: formData.baekjoon,
        mainLanguage: formData.language as MainLanguage,
        applyReason: formData.motivation || "",
        recruitmentId: activeRecruitment.id,
      });

      toast.success("입단 신청이 성공적으로 접수되었습니다.");
      setIsSubmitted(true);
      return true;
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, "신청 제출 중 오류가 발생했습니다."));
      return false;
    }
  };

  const renderForm = () => {
    if (loadingRecruitment) {
      return (
        <p role="status" className="px-5 md:px-10 lg:px-16 py-12 text-sm text-black/70">
          모집 공고를 불러오는 중...
        </p>
      );
    }
    if (loadError) {
      return (
        <SignupNotice
          title="모집 공고를 불러오지 못했습니다."
          description={loadError}
          onRetry={fetchActiveRecruitment}
        />
      );
    }
    if (!activeRecruitment) {
      return (
        <SignupNotice
          title="현재 모집 진행 중인 공고가 없습니다."
          description="모집이 시작되면 신청할 수 있습니다. 모집 일정은 메인 페이지에서 확인해주세요."
        />
      );
    }
    return (
      <SignupForm
        recruitments={recruitments}
        selectedRecruitment={activeRecruitment}
        onSelectRecruitment={setActiveRecruitment}
        onSubmit={handleSubmit}
        hasRecruitmentStep={hasRecruitmentStep}
      />
    );
  };

  return (
    <div className="min-h-[calc(100dvh-3.5rem)] lg:h-[calc(100dvh-3.5rem)] lg:overflow-hidden flex flex-col bg-neutral-100 text-black">
      <AnimatePresence mode="wait">
        {!isSubmitted ? (
          <motion.div
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="flex-1 flex flex-col lg:flex-row lg:min-h-0"
          >
            {/* 좌측: 타이틀 영역 */}
            <div className="lg:w-[38%] lg:border-r border-b lg:border-b-0 border-black/10 flex flex-col justify-between px-5 md:px-10 py-8 md:py-12 lg:overflow-y-auto">
              <div>
                <h1 className="text-5xl md:text-6xl lg:text-7xl font-black leading-[0.95] tracking-tighter">
                  입단 신청
                </h1>
              </div>

              <div className="mt-8 lg:mt-0 space-y-6">
                <p className="text-base md:text-lg font-semibold text-black/60 leading-relaxed">
                  아래 내용을 작성하고<br />
                  SOLUTIO에 합류하세요.
                </p>
                <FaqAccordion />
              </div>
            </div>

            {/* 우측: 폼 영역 — 수직 중앙 */}
            <div className="flex-1 flex flex-col justify-center-safe lg:overflow-y-auto">
              {renderForm()}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="success"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="flex-1 flex flex-col lg:flex-row lg:min-h-0"
          >
            {/* 좌측 */}
            <div className="lg:w-[38%] lg:border-r border-b lg:border-b-0 border-black/10 flex flex-col justify-between px-5 md:px-10 py-8 md:py-12">
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-black leading-[0.95] tracking-tighter">
                신청<br />완료
              </h1>
              <p className="mt-8 lg:mt-0 text-base md:text-lg font-semibold text-black/60 leading-relaxed">
                SOLUTIO에 지원해주셔서 감사합니다.<br />
                좋은 결과가 있기를 진심으로 기원합니다.
              </p>
            </div>

            {/* 우측 — 수직 중앙 */}
            <div className="flex-1 flex flex-col items-start justify-center px-5 md:px-10 lg:px-16 py-12">
              <div className="space-y-8 w-full max-w-lg">
                <p className="text-lg font-semibold text-black/70">
                  합격 발표는 메인 페이지에서 확인하실 수 있습니다.
                </p>
                <div className="flex gap-4">
                  <button
                    onClick={() => navigate("/")}
                    className="px-6 py-3 bg-black text-white font-bold hover:bg-black/85 transition-colors flex items-center gap-2"
                  >
                    홈으로 가기
                    <span>→</span>
                  </button>
                  <button
                    onClick={() => navigate("/login")}
                    className="px-6 py-3 border border-black/30 font-bold hover:bg-black/5 transition-colors"
                  >
                    로그인하기
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
