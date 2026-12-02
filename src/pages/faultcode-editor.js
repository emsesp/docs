import React from 'react';
import Layout from '@theme/Layout';
import FaultCodeEditor from '@site/src/components/FaultCodeEditor';

export default function FaultCodeEditorPage() {
  return (
    <Layout
      title="Fault Code Editor"
      description="Add, fix and translate the explanations of the fault codes of EMS-ESP"
      noIndex>
      {/* full width: .main-wrapper is a flex column, so auto margins would
          otherwise shrink-wrap and center the content */}
      <main style={{width: '100%', padding: '0 1rem', boxSizing: 'border-box'}}>
        <h1 style={{margin: '0.75rem 0 0'}}>Fault Code Editor</h1>
        <FaultCodeEditor />
      </main>
    </Layout>
  );
}
