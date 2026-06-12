export default class PaymentFormConfiguration{
    operation;
    settings;
    features;
    constructor(operation,settings,features){
        this.operation=operation;
        this.settings=settings;
        this.features=features;
    }
}