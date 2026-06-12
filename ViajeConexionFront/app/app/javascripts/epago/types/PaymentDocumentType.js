import ErrorHelper from "../helpers/ErrorHelper";

export default class PaymentDocumentType{
    constructor(config){
        this.initBasicFieldsValues(config);
    }
    initBasicFieldsValues(config){
        if(config.type){
            this.type=config.type;
        }else{
            throw ErrorHelper.getErrorMessage('ERROR.DOCUMENT.TYPE-REQUIRED');
        }
        if(config.number){
            this.number=config.number;
        }else{
            throw ErrorHelper.getErrorMessage('ERROR.DOCUMENT.NUMBER-REQUIRED');
        }
    }
}