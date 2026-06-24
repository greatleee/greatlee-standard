export const PROFILES = {
  full: {
    projectName: 'binary-prediction',
    paths: { backend: 'backend', frontend: 'frontend' },
    frontend: true,
    modules: { frontend_design: true, codex_review: true },
    standardVersion: '1.0.0',
  },
  'be-only': {
    projectName: 'binary-prediction',
    paths: { backend: 'backend', frontend: 'frontend' },
    frontend: false,
    modules: { frontend_design: false, codex_review: false },
    standardVersion: '1.0.0',
  },
};
