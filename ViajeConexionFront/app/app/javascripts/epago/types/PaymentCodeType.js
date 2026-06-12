import ErrorHelper from "../helpers/ErrorHelper";

export default class PaymentCodeType{
    constructor(config,mode){
        var _mode='full';
        if(mode){
            _mode=mode;
        }
        this.initBasicFieldsValues(config,_mode);
    }
    initBasicFieldsValues(config, mode){
        if(config.processorCode){
            this.processorCode=config.processorCode;
        }else{
            if(mode==='full'){
                throw ErrorHelper.getErrorMessage('ERROR.PAYMENT_CODE.PROCESSOR-REQUIRED');
            }
        }
    }
}