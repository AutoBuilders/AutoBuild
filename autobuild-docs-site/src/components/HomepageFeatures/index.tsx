import type {ReactNode} from 'react';
import clsx from 'clsx';
import Heading from '@theme/Heading';
import styles from './styles.module.css';
import PipelineBuilderIcon from '@site/static/img/icon-pipeline-builder.svg';
import ContainerExecutionIcon from '@site/static/img/icon-container-execution.svg';

import BuildVisibilityIcon from '@site/static/img/icon-build-visibility.svg';

type FeatureItem = {
  title: string;
  icon: ReactNode;
  description: ReactNode;
};

const FeatureList: FeatureItem[] = [
  {
    title: 'Low-code Pipeline Builder',
    icon: <PipelineBuilderIcon />,
    description: (
      <>
        Define your entire pipeline from the UI — stages, scripts, and triggers — without writing complex config files by hand.
      </>
    ),
  },
  {
    title: 'Container-based Execution',
    icon: <ContainerExecutionIcon />,
    description: (
      <>
        Every build runs in an isolated Docker container — consistent environments, no dependency conflicts, and clean execution every time.
      </>
    ),
  },
  {
    title: 'Real-time Build Visibility',
    icon: <BuildVisibilityIcon />,
    description: (
      <>
        See live stage progress, logs, and build status directly in the app — or right in your VCS without switching context.
      </>
    ),
  },
];

function Feature({title, icon, description}: FeatureItem) {
  return (
    <div className={clsx('col col--4')}>
      <div className="text--center" style={{padding: '1rem 0'}}>
        {icon}
      </div>
      <div className="text--center padding-horiz--md">
        <Heading as="h3">{title}</Heading>
        <p>{description}</p>
      </div>
    </div>
  );
}

export default function HomepageFeatures(): ReactNode {
  return (
    <section className={styles.features}>
      <div className="container">
        <div className="row">
          {FeatureList.map((props, idx) => (
            <Feature key={idx} {...props} />
          ))}
        </div>
      </div>
    </section>
  );
}
