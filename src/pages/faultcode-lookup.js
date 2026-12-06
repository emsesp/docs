import React from 'react';
import Layout from '@theme/Layout';
import FaultCodeLookup from '@site/src/components/FaultCodeLookup';

export default function FaultCodeLookupPage() {
  return (
    <Layout
      title="Fault code lookup"
      description="Look up the fault codes that the fault code lists of EMS-ESP explain, and where each text comes from">
      <main className="container margin-vert--lg">
        <h1>Fault code lookup</h1>
        <p>
          Which codes are in the fault code lists, and where each text comes from. The texts are the wording of the
          manufacturers, without any guarantee.
        </p>
        <FaultCodeLookup />
      </main>
    </Layout>
  );
}
