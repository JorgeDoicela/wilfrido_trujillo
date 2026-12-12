import { useState, useEffect, useCallback } from 'react';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/shared/hooks/useAuth';
import { usePermission } from '@/shared/hooks/usePermission';
import { AuthGatePage } from '@/modules/auth/pages/AuthGatePage';
import { WorkspaceSelectorSection } from '@/modules/admin/components/WorkspaceSelectorSection';
import { PracticasOverviewPage } from '@/modules/practicas/pages/PracticasOverviewPage';
import { EventWorkspaceView } from '@/modules/eventos/components/EventWorkspaceView';
import { CertificatesSection } from '@/modules/eventos/components/CertificatesSection';
import { CreateWorkspaceModal } from '@/modules/admin/components/CreateWorkspaceModal';
import { CreateTestModal } from '@/modules/practicas/components/CreateTestModal';
import { UploadResourceModal } from '@/modules/practicas/components/UploadResourceModal';
import { ReviewDocumentModal } from '@/modules/practicas/components/ReviewDocumentModal';
import { EventQrShareModal } from '@/modules/eventos/components/EventQrShareModal';
import { IssueCertificateModal } from '@/modules/eventos/components/IssueCertificateModal';
import { PublicEventPortal } from '@/modules/eventos/pages/PublicEventPortal';
import { VerifyCertificatePortal } from '@/modules/eventos/pages/VerifyCertificatePortal';
import { workspacesApi } from '@/shared/api/workspaces.api';
import { testsApi } from '@/modules/practicas/api/tests.api';
import { resourcesApi } from '@/modules/practicas/api/resources.api';
import { documentsApi } from '@/modules/practicas/api/documents.api';
import { certificatesApi } from '@/modules/eventos/api/certificates.api';
import type { Workspace } from '@/shared/types/workspace.types';
import type { Test, TestResult } from '@/shared/types/test.types';
import type { ResourceFile } from '@/shared/types/resource.types';
import type { DocumentSubmission } from '@/shared/types/document.types';
import type { Certificate } from '@/shared/types/certificate.types';
import { FluentShell } from '@/shared/components/FluentShell';
import { LandingPage } from '@/modules/landing/pages/LandingPage';

export default function App() {
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const canReviewDocuments = usePermission('document:review');
  const canSubmitDocuments = usePermission('document:submit');
  const canManageCertificates = usePermission('certificate:manage');

  const [activeNavTab, setActiveNavTab] = useState('practicas');
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [selectedWorkspace, setSelectedWorkspace] = useState<Workspace | null>(null);
  const [isEnrolled, setIsEnrolled] = useState(true);
  const [inductionWatched, setInductionWatched] = useState(false);
  const [activeTest, setActiveTest] = useState<Test | null>(null);
  const [testResult, setTestResult] = useState<TestResult | null>(null);
  const [resources, setResources] = useState<ResourceFile[]>([]);
  const [submissions, setSubmissions] = useState<DocumentSubmission[]>([]);
  const [mySubmissions, setMySubmissions] = useState<DocumentSubmission[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [workspaceCertificates, setWorkspaceCertificates] = useState<Certificate[]>([]);
  const [selectedSubmissionForReview, setSelectedSubmissionForReview] =
    useState<DocumentSubmission | null>(null);
  const [publicEventCode, setPublicEventCode] = useState<string | null>(null);
  const [verifyHash, setVerifyHash] = useState<string | null>(null);
  const [currentRoute, setCurrentRoute] = useState<'landing' | 'app' | 'eventos' | 'certificados'>(
    'landing',
  );

  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isCreateTestModalOpen, setIsCreateTestModalOpen] = useState(false);
  const [isUploadResourceModalOpen, setIsUploadResourceModalOpen] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [isIssueCertModalOpen, setIsIssueCertModalOpen] = useState(false);

  // Loading flags
  const [isLoadingWorkspaces, setIsLoadingWorkspaces] = useState(false);
  const [isLoadingTest, setIsLoadingTest] = useState(false);
  const [isLoadingResources, setIsLoadingResources] = useState(false);
  const [isLoadingSubmissions, setIsLoadingSubmissions] = useState(false);
  const [isLoadingCertificates, setIsLoadingCertificates] = useState(false);

  const fetchWorkspaces = useCallback(async () => {
    try {
      setIsLoadingWorkspaces(true);
      const data = isAuthenticated
        ? await workspacesApi.getAll()
        : await workspacesApi.getPublicActive();
      setWorkspaces(data);
    } catch {
      setWorkspaces([]);
    } finally {
      setIsLoadingWorkspaces(false);
    }
  }, [isAuthenticated]);

  const fetchAllCertificates = useCallback(async () => {
    if (!isAuthenticated) {
      setCertificates([]);
      return;
    }
    try {
      setIsLoadingCertificates(true);
      const data = canManageCertificates
        ? await certificatesApi.getAll()
        : await certificatesApi.getMine();
      setCertificates(data);
    } catch {
      setCertificates([]);
    } finally {
      setIsLoadingCertificates(false);
    }
  }, [isAuthenticated, canManageCertificates]);

  const fetchWorkspaceData = useCallback(
    async (ws: Workspace) => {
      if (!isAuthenticated) return;

      // Reset state for new workspace
      setInductionWatched(false);
      setIsEnrolled(true);
      setTestResult(null);
      setActiveTest(null);
      setResources([]);
      setSubmissions([]);
      setMySubmissions([]);
      setWorkspaceCertificates([]);

      // 1. Recursos del espacio
      setIsLoadingResources(true);
      resourcesApi
        .getByWorkspace(ws.id)
        .then((data) => setResources(data))
        .catch(() => setResources([]))
        .finally(() => setIsLoadingResources(false));

      // 2. Si es EVENTO, cargar certificados del espacio y terminar
      if (ws.type === 'EVENTO') {
        if (canManageCertificates) {
          certificatesApi
            .getByWorkspace(ws.id)
            .then((data) => setWorkspaceCertificates(data))
            .catch(() => setWorkspaceCertificates([]));
        } else {
          certificatesApi
            .getMine()
            .then((data) =>
              setWorkspaceCertificates(data.filter((c) => c.workspaceId === ws.id)),
            )
            .catch(() => setWorkspaceCertificates([]));
        }
        return;
      }

      // 3. Estado de inscripción e inducción
      try {
        const enrollment = await workspacesApi.getInductionStatus(ws.id);
        setIsEnrolled(true);
        setInductionWatched(Boolean(enrollment.inductionVideoWatched));
        if (enrollment.testPassed) {
          setTestResult({
            attemptId: enrollment.id,
            scoreObtained: enrollment.testScore ?? 10,
            passingScore: 7,
            passed: true,
            correctCount: 0,
            totalQuestions: 0,
            completedAt: enrollment.updatedAt || enrollment.createdAt,
          });
        }
      } catch {
        setIsEnrolled(false);
        setInductionWatched(false);
      }

      // 4. Evaluación e intentos del estudiante
      setIsLoadingTest(true);
      try {
        const test = await testsApi.getByWorkspace(ws.id);
        setActiveTest(test);
        if (test) {
          try {
            const attempts = await testsApi.getMyAttempts(test.id);
            const passedAttempt = attempts.find((a) => a.passed);
            if (passedAttempt) {
              setTestResult({
                attemptId: passedAttempt.id,
                scoreObtained: passedAttempt.scoreObtained,
                passingScore: test.passingScore,
                passed: true,
                correctCount: Math.round(
                  (passedAttempt.scoreObtained / 10) * test.questions.length,
                ),
                totalQuestions: test.questions.length,
                completedAt: passedAttempt.completedAt,
              });
            }
          } catch {
            // Sin intentos previos
          }
        }
      } catch {
        setActiveTest(null);
      } finally {
        setIsLoadingTest(false);
      }

      // 5. Entregas documentales (según permisos PBAC)
      setIsLoadingSubmissions(true);
      try {
        const tasks: Promise<void>[] = [];
        if (canReviewDocuments) {
          tasks.push(
            documentsApi
              .getWorkspaceSubmissions(ws.id)
              .then((data) => setSubmissions(data))
              .catch(() => setSubmissions([])),
          );
        }
        if (canSubmitDocuments) {
          tasks.push(
            documentsApi
              .getMySubmissions(ws.id)
              .then((data) => setMySubmissions(data))
              .catch(() => setMySubmissions([])),
          );
        }
        await Promise.all(tasks);
      } finally {
        setIsLoadingSubmissions(false);
      }
    },
    [isAuthenticated, canReviewDocuments, canSubmitDocuments, canManageCertificates],
  );

  // Enrutamiento mediante hash
  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#/eventos/')) {
        const code = hash.replace('#/eventos/', '');
        setPublicEventCode(code);
        setVerifyHash(null);
        setCurrentRoute('eventos');
      } else if (hash.startsWith('#/certificados/validar/')) {
        const h = hash.replace('#/certificados/validar/', '');
        setVerifyHash(h);
        setPublicEventCode(null);
        setCurrentRoute('certificados');
      } else if (
        hash.startsWith('#/app') ||
        hash.startsWith('#/practicas') ||
        hash.startsWith('#/vinculacion') ||
        hash.startsWith('#/certificados') ||
        hash.startsWith('#/eventos') ||
        hash.startsWith('#/espacios')
      ) {
        setPublicEventCode(null);
        setVerifyHash(null);
        setCurrentRoute('app');
        if (hash.startsWith('#/practicas')) setActiveNavTab('practicas');
        else if (hash.startsWith('#/vinculacion')) setActiveNavTab('vinculacion');
        else if (hash.startsWith('#/certificados')) setActiveNavTab('certificados');
        else if (hash.startsWith('#/eventos')) setActiveNavTab('eventos');
        else if (hash.startsWith('#/espacios')) setActiveNavTab('espacios');
      } else {
        setPublicEventCode(null);
        setVerifyHash(null);
        setCurrentRoute('landing');
      }
    };

    handleHash();
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  // Cargar espacios al iniciar o cambiar autenticación
  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchWorkspaces();
      void fetchAllCertificates();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchWorkspaces, fetchAllCertificates]);

  // Cargar datos del espacio seleccionado
  useEffect(() => {
    if (selectedWorkspace && isAuthenticated) {
      const timer = setTimeout(() => {
        void fetchWorkspaceData(selectedWorkspace);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [selectedWorkspace, isAuthenticated, fetchWorkspaceData]);

  const handleSelectNavTab = (tab: string) => {
    setActiveNavTab(tab);
    window.location.hash = `#/${tab}`;
  };

  const handleSelectWorkspace = (ws: Workspace) => {
    setSelectedWorkspace(ws);
    if (ws.type === 'PRACTICAS') {
      setActiveNavTab('practicas');
      window.location.hash = '#/practicas';
    } else if (ws.type === 'VINCULACION') {
      setActiveNavTab('vinculacion');
      window.location.hash = '#/vinculacion';
    } else if (ws.type === 'EVENTO') {
      setActiveNavTab('eventos');
      window.location.hash = '#/eventos';
    }
  };

  const handleSync = async () => {
    await Promise.all([
      fetchWorkspaces(),
      fetchAllCertificates(),
      selectedWorkspace ? fetchWorkspaceData(selectedWorkspace) : Promise.resolve(),
    ]);
  };

  const handleJoinCurrentWorkspace = async () => {
    if (!selectedWorkspace) return;
    await workspacesApi.joinByCode(selectedWorkspace.accessCode);
    setIsEnrolled(true);
    await fetchWorkspaceData(selectedWorkspace);
  };

  const handleJoinSuccess = (res: { workspace: Workspace }) => {
    if (!res.workspace) return;
    setWorkspaces((prev) =>
      prev.some((w) => w.id === res.workspace.id) ? prev : [res.workspace, ...prev],
    );
    handleSelectWorkspace(res.workspace);
  };

  // Rutas públicas sin autenticación
  if (currentRoute === 'eventos' && publicEventCode) {
    return (
      <PublicEventPortal
        accessCode={publicEventCode}
        onBackToApp={() => {
          setPublicEventCode(null);
          window.location.hash = '';
        }}
      />
    );
  }

  if (currentRoute === 'certificados' && verifyHash) {
    return (
      <VerifyCertificatePortal
        hash={verifyHash}
        onBackToApp={() => {
          setVerifyHash(null);
          window.location.hash = '';
        }}
      />
    );
  }

  if (currentRoute === 'landing') {
    return (
      <LandingPage
        workspaces={workspaces}
        onEnterPortal={() => {
          window.location.hash = '#/app';
        }}
        onSelectWorkspace={(ws) => {
          setSelectedWorkspace(ws);
          if (ws.type === 'PRACTICAS') setActiveNavTab('practicas');
          else if (ws.type === 'VINCULACION') setActiveNavTab('vinculacion');
          else if (ws.type === 'EVENTO') setActiveNavTab('eventos');
          window.location.hash = '#/app';
        }}
        onJoinSpace={async (code) => {
          if (isAuthenticated) {
            try {
              const res = await workspacesApi.joinByCode(code);
              if (res.workspace) {
                handleJoinSuccess(res);
                return;
              }
            } catch {
              // Continuar a la vista de la app
            }
          }
          const found = workspaces.find(
            (w) => w.accessCode.toUpperCase() === code.trim().toUpperCase(),
          );
          if (found) {
            handleSelectWorkspace(found);
          } else {
            window.location.hash = '#/app';
          }
        }}
        onVerifyCertificate={(hash) => {
          window.location.hash = `#/certificados/validar/${hash}`;
        }}
      />
    );
  }

  // Carga inicial de sesión
  if (isAuthLoading) {
    return (
      <div className="min-h-screen bg-surface-noir flex items-center justify-center text-white">
        <Loader2 className="w-7 h-7 animate-spin" />
      </div>
    );
  }

  // Portal interno requiere autenticación real
  if (!isAuthenticated) {
    return (
      <AuthGatePage
        onBackToLanding={() => {
          window.location.hash = '';
        }}
      />
    );
  }

  const activePracticasWorkspace =
    selectedWorkspace?.type === 'PRACTICAS' ? selectedWorkspace : null;
  const activeVinculacionWorkspace =
    selectedWorkspace?.type === 'VINCULACION' ? selectedWorkspace : null;
  const activeEventoWorkspace =
    selectedWorkspace?.type === 'EVENTO' ? selectedWorkspace : null;
  const certTargetWorkspace = selectedWorkspace || workspaces[0] || null;

  return (
    <FluentShell
      workspaces={workspaces}
      certificatesCount={certificates.length}
      selectedWorkspace={selectedWorkspace}
      onSelectWorkspace={handleSelectWorkspace}
      activeNavTab={activeNavTab}
      onSelectNavTab={handleSelectNavTab}
      onSync={handleSync}
      onOpenCreateWorkspaceModal={() => setIsCreateModalOpen(true)}
      onLogout={() => {
        setSelectedWorkspace(null);
        setCertificates([]);
        window.location.hash = '';
      }}
    >
      {/* VISTA 1: PRÁCTICAS PREPROFESIONALES */}
      {activeNavTab === 'practicas' &&
        (activePracticasWorkspace ? (
          <PracticasOverviewPage
            workspace={activePracticasWorkspace}
            isEnrolled={isEnrolled}
            onJoinCurrentWorkspace={handleJoinCurrentWorkspace}
            onBackToCatalog={() => setSelectedWorkspace(null)}
            inductionWatched={inductionWatched}
            onInductionComplete={() => setInductionWatched(true)}
            activeTest={activeTest}
            isLoadingTest={isLoadingTest}
            testResult={testResult}
            onTestPassed={(res) => setTestResult(res)}
            onOpenCreateTestModal={() => setIsCreateTestModalOpen(true)}
            resources={resources}
            isLoadingResources={isLoadingResources}
            onOpenUploadResourceModal={() => setIsUploadResourceModalOpen(true)}
            onDeleteResourceSuccess={(id) => {
              setResources((prev) => prev.filter((r) => r.id !== id));
            }}
            mySubmissions={mySubmissions}
            allSubmissions={submissions}
            isLoadingSubmissions={isLoadingSubmissions}
            onUploadSuccess={(sub) => {
              setMySubmissions((prev) => [sub, ...prev]);
              setSubmissions((prev) => [sub, ...prev]);
            }}
            onOpenReviewSubmission={(sub) => {
              setSelectedSubmissionForReview(sub);
              setIsReviewModalOpen(true);
            }}
          />
        ) : (
          <WorkspaceSelectorSection
            workspaces={workspaces.filter((w) => w.type === 'PRACTICAS')}
            isLoading={isLoadingWorkspaces}
            onSelectWorkspace={handleSelectWorkspace}
            onOpenCreateModal={() => setIsCreateModalOpen(true)}
            onJoinSuccess={handleJoinSuccess}
          />
        ))}

      {/* VISTA 2: VINCULACIÓN CON LA SOCIEDAD */}
      {activeNavTab === 'vinculacion' &&
        (activeVinculacionWorkspace ? (
          <PracticasOverviewPage
            workspace={activeVinculacionWorkspace}
            isEnrolled={isEnrolled}
            onJoinCurrentWorkspace={handleJoinCurrentWorkspace}
            onBackToCatalog={() => setSelectedWorkspace(null)}
            inductionWatched={inductionWatched}
            onInductionComplete={() => setInductionWatched(true)}
            activeTest={activeTest}
            isLoadingTest={isLoadingTest}
            testResult={testResult}
            onTestPassed={(res) => setTestResult(res)}
            onOpenCreateTestModal={() => setIsCreateTestModalOpen(true)}
            resources={resources}
            isLoadingResources={isLoadingResources}
            onOpenUploadResourceModal={() => setIsUploadResourceModalOpen(true)}
            onDeleteResourceSuccess={(id) => {
              setResources((prev) => prev.filter((r) => r.id !== id));
            }}
            mySubmissions={mySubmissions}
            allSubmissions={submissions}
            isLoadingSubmissions={isLoadingSubmissions}
            onUploadSuccess={(sub) => {
              setMySubmissions((prev) => [sub, ...prev]);
              setSubmissions((prev) => [sub, ...prev]);
            }}
            onOpenReviewSubmission={(sub) => {
              setSelectedSubmissionForReview(sub);
              setIsReviewModalOpen(true);
            }}
          />
        ) : (
          <WorkspaceSelectorSection
            workspaces={workspaces.filter((w) => w.type === 'VINCULACION')}
            isLoading={isLoadingWorkspaces}
            onSelectWorkspace={handleSelectWorkspace}
            onOpenCreateModal={() => setIsCreateModalOpen(true)}
            onJoinSuccess={handleJoinSuccess}
          />
        ))}

      {/* VISTA 3: CONFERENCIAS Y EVENTOS */}
      {activeNavTab === 'eventos' &&
        (activeEventoWorkspace ? (
          <EventWorkspaceView
            workspace={activeEventoWorkspace}
            resources={resources}
            isLoadingResources={isLoadingResources}
            certificates={workspaceCertificates}
            isLoadingCertificates={isLoadingCertificates}
            onBackToCatalog={() => setSelectedWorkspace(null)}
            onOpenQrModal={() => setIsQrModalOpen(true)}
            onOpenPublicPortal={(code) => {
              setPublicEventCode(code);
              window.location.hash = `#/eventos/${code}`;
            }}
            onOpenUploadResourceModal={() => setIsUploadResourceModalOpen(true)}
            onDownloadResource={async (res) => {
              await resourcesApi.download(res.id, `${res.title}.pdf`);
            }}
            onDeleteResource={async (id) => {
              await resourcesApi.delete(id);
              setResources((prev) => prev.filter((r) => r.id !== id));
            }}
            onOpenIssueCertModal={() => setIsIssueCertModalOpen(true)}
            onVerifyHash={(hash) => {
              setVerifyHash(hash);
              window.location.hash = `#/certificados/validar/${hash}`;
            }}
          />
        ) : (
          <WorkspaceSelectorSection
            workspaces={workspaces.filter((w) => w.type === 'EVENTO')}
            isLoading={isLoadingWorkspaces}
            onSelectWorkspace={handleSelectWorkspace}
            onOpenCreateModal={() => setIsCreateModalOpen(true)}
            onJoinSuccess={handleJoinSuccess}
          />
        ))}

      {/* VISTA 4: CERTIFICADOS Y REGISTRO QR */}
      {activeNavTab === 'certificados' && (
        <CertificatesSection
          certificates={certificates}
          isLoading={isLoadingCertificates}
          onOpenIssueModal={() => setIsIssueCertModalOpen(true)}
          onVerifyHash={(hash) => {
            setVerifyHash(hash);
            window.location.hash = `#/certificados/validar/${hash}`;
          }}
        />
      )}

      {/* VISTA 5: CATÁLOGO GENERAL DE ESPACIOS */}
      {activeNavTab === 'espacios' && (
        <WorkspaceSelectorSection
          workspaces={workspaces}
          isLoading={isLoadingWorkspaces}
          onSelectWorkspace={handleSelectWorkspace}
          onOpenCreateModal={() => setIsCreateModalOpen(true)}
          onJoinSuccess={handleJoinSuccess}
        />
      )}

      {/* Modales de la aplicación */}
      <CreateWorkspaceModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={(newWs) => {
          setWorkspaces((prev) => [newWs, ...prev]);
          handleSelectWorkspace(newWs);
        }}
      />

      {selectedWorkspace && (
        <>
          <CreateTestModal
            isOpen={isCreateTestModalOpen}
            workspaceId={selectedWorkspace.id}
            workspaceTitle={selectedWorkspace.title}
            onClose={() => setIsCreateTestModalOpen(false)}
            onSuccess={(created) => setActiveTest(created)}
          />

          <UploadResourceModal
            isOpen={isUploadResourceModalOpen}
            workspaceId={selectedWorkspace.id}
            workspaceTitle={selectedWorkspace.title}
            onClose={() => setIsUploadResourceModalOpen(false)}
            onSuccess={(created) => setResources((prev) => [created, ...prev])}
          />

          <EventQrShareModal
            isOpen={isQrModalOpen}
            workspaceId={selectedWorkspace.id}
            workspaceTitle={selectedWorkspace.title}
            accessCode={selectedWorkspace.accessCode}
            onClose={() => setIsQrModalOpen(false)}
            onOpenPublicPortal={(code) => {
              setPublicEventCode(code);
              window.location.hash = `#/eventos/${code}`;
            }}
          />
        </>
      )}

      {certTargetWorkspace && (
        <IssueCertificateModal
          isOpen={isIssueCertModalOpen}
          workspaceId={certTargetWorkspace.id}
          workspaceTitle={certTargetWorkspace.title}
          onClose={() => setIsIssueCertModalOpen(false)}
          onSuccess={(created) => {
            setCertificates((prev) => [created, ...prev]);
            if (selectedWorkspace?.id === created.workspaceId) {
              setWorkspaceCertificates((prev) => [created, ...prev]);
            }
          }}
        />
      )}

      <ReviewDocumentModal
        key={selectedSubmissionForReview?.id ?? 'review-modal'}
        isOpen={isReviewModalOpen}
        submission={selectedSubmissionForReview}
        onClose={() => {
          setIsReviewModalOpen(false);
          setSelectedSubmissionForReview(null);
        }}
        onSuccess={(updated) => {
          setSubmissions((prev) =>
            prev.map((s) => (s.id === updated.id ? { ...s, ...updated } : s)),
          );
          setMySubmissions((prev) =>
            prev.map((s) => (s.id === updated.id ? { ...s, ...updated } : s)),
          );
        }}
      />
    </FluentShell>
  );
}
