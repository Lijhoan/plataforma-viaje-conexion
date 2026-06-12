export default class PaymentExpirationType{

    constructor(config,mode){
        var _mode='full';
        if(mode){
            _mode=mode;
        }
        this.initBasicFieldsValues(config,_mode);
    }
    initBasicFieldsValues(config){
        if(config.type){
            this.type=config.type;
        }else{
            if(mode==='full'){
                throw ErrorHelper.getErrorMessage('ERROR.PAYMENT_EXPIRATION.TYPE-REQUIRED');
            }
        }
        if(config.date){
            this.date=config.date;
        }else{
            if(mode==='full'){
                throw ErrorHelper.getErrorMessage('ERROR.PAYMENT_EXPIRATION.DATE-REQUIRED');
            }
        }

    }
}