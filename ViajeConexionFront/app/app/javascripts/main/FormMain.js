import PaymentFormWidget from '../epago/widget/PaymentFormWidget';
import PackageJSON from '../../../package.json';

global.Epago = {
    version: PackageJSON.version,
    Form: PaymentFormWidget,
    types: {

    }
};
