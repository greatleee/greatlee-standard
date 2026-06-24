export const PROFILES = {
  full: {
    projectName: 'binary-prediction',
    paths: { backend: 'backend', frontend: 'frontend' },
    frontend: true,
    modules: { frontend_design: true, review: true },
    standardVersion: '1.0.0',
  },
  'be-only': {
    projectName: 'binary-prediction',
    paths: { backend: 'backend', frontend: 'frontend' },
    frontend: false,
    modules: { frontend_design: false, review: false },
    standardVersion: '1.0.0',
  },
};
