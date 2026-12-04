import { DsyStepper } from '@ngx-daisy/cdk/steps';
import type { Playground } from '../../playground/playground.types';
import { ProjectSetup } from '../example/project-setup';
import { WorkspaceSetup } from '../example/workspace-setup';

export const playground: Playground = {
  components: [{ class: DsyStepper /** Generate props during build */ }],
  previews: [WorkspaceSetup],
  inlinePreviews: [
    { title: 'Required project name', component: ProjectSetup, showTypescript: true },
  ],
};
