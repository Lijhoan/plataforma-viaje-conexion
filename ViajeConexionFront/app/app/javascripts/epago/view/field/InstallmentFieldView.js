import ObjectHelper from "../../helpers/ObjectHelper";
import DOMHelper from "../../helpers/DOMHelper";
import ElementBaseBehavior from "../../element/behavior/ElementBaseBehavior";
import StringValidator from "../../validator/StringValidator";
import ErrorDisplayerFieldView from "../displayer/ErrorDisplayerFieldView";
import CardValidator from "../../validator/CardValidator";

export default class InstallmentFieldView extends ElementBaseBehavior {
    constructor(config) {
        super();
        this.config = ObjectHelper.mix(DEFAULT_CONFIG, config);
        if (this.config.paymentForm) {
            this.paymentForm = this.config.paymentForm;
            this.localeService = this.paymentForm.localeService;
        } else {
            throw Error('InstallmentsFieldView constructor requires a paymentForm in config parameter');
        }
        this.cardValidator = new CardValidator({
            accept: this.config.brands
        });

        this.initSection();
        this.initSelect();
        this.initContainer();
        this.initErrorDisplayer();
        this.bindEvents(this.select);
        this.initDeferredSelect();
        this.setPreDefinedInstallments();
    }

    setPreDefinedInstallments() {
        if (this.paymentForm.installments) {
            if (this.paymentForm.installments.type === 'FIXED') {
                this.setInstallments([{ 
                    option: this.paymentForm.installments.number,
                    message: (this.paymentForm.installments.number + ' cuotas'),
                }])
            }
            this.show();
        }
    }

    initSection() {
        var me = this,
            element = DOMHelper.querySingleElement(
                this.paymentForm.getEl(),
                this.config.selectors.section
            );
        
        element.addEventListener('change', function (event) {
            me.handleInstallmentChange(event);
        });
        if (element) {
            this.section = element;
        } else {
            throw Error('InstallmentsFieldView section is not present');
        }
    }

    initDeferredSelect() {
        var me = this,
            element = DOMHelper.querySingleElement(
                this.paymentForm.getEl(),
                this.config.selectors.deferredSelect
            );
        if (element) {
            element.addEventListener('change', function () {
                me.onChange(element);
            });
            element.disabled = true;
            element.value = '0';
            this.deferredSelect = element;
        } else {
            throw Error('InstallmentsFieldView deferred select is not present');
        }
    }

    handleInstallmentChange(event) {
        const selectedValue = event.target.value;        
        const deferredInstallmentSelect = this.deferredSelect;        
        if (selectedValue === '0') { 
            deferredInstallmentSelect.disabled = true;
            deferredInstallmentSelect.value = '0'; 
        } else {
            deferredInstallmentSelect.disabled = false;
        }
    }

    initSelect() {
        var me = this,
            element = DOMHelper.querySingleElement(
                this.paymentForm.getEl(),
                this.config.selectors.select
            );
        if (element) {
            // element.addEventListener('keyup',function(){
            //     me.onKeyPress(element);
            // })
            element.addEventListener('change', function () {
                me.onChange(element);
            })
            this.select = element;
        } else {
            throw Error('InstallmentsFieldView select is not present');
        }

    }

    initContainer() {
        var element = DOMHelper.querySingleElement(
            this.paymentForm.getEl(),
            this.config.selectors.container
        );
        if (element) {
            this.container = element;
        } else {
            throw Error('InstallmentsFieldView container is not present');
        }
    }
    initErrorDisplayer() {
        this.errorDisplayer = new ErrorDisplayerFieldView({
            paymentForm: this.config.paymentForm,
            errorDisplayer: this.config.selectors.errorDisplayer
        });
    }
    onChange(select) {
        var value = select.options[select.selectedIndex].value;
        this.onChangeValue(select, value);
    }
    onChangeValue(select, newValue) {
        var me = this,
            config = me.config,
            listeners = config.listeners ? config.listeners : {},
            change = listeners.change ? listeners.change : ObjectHelper.emptyFunction;
        change(select, newValue);
    }
    setInstallments(installments) {
        DOMHelper.clearElement(this.select);
        if (installments && installments.length > 0) {
            for (let installment of installments) {
                var installmentEl;
                if (installment.message){
                    installmentEl = DOMHelper.createElementFromString(
                        `<option value="${installment.option}">${installment.message}</option>`
                    );
                } else {
                    installmentEl = DOMHelper.createElementFromString(
                        `<option value="${installment.months}">${installment.months} cuotas de ${installment.quota}</option>`
                    );
                }
                DOMHelper.appendNode(this.select, installmentEl[0]);
            }
        } else {
            let installmentEl = DOMHelper.createElementFromString(`<option value="0">Sin cuotas</option>`);
            DOMHelper.appendNode(this.select, installmentEl[0]);
        }
        this.handleInstallmentChange({ target: this.select });
    }
    validate() {
        DOMHelper.removeClass(this.container, 'invalid-field');
        try {
            var value = this.select.options[this.select.selectedIndex].value;
            if (StringValidator.isEmpty(value)) {
                throw Error('FORM.INPUTS.VALIDATOR.SAVEDCARD-EMPTY');
            }
            // this.validateDocumentNumber(value);
        } catch (error) {
            var errorMessage = this.localeService.getMessage(error.message);
            this.handleValidator(errorMessage);
            this.onValidate(false, errorMessage);
            return false;
        }
        this.onValidate(true);
        return true;
    }
    handleValidator(message) {
        DOMHelper.addClass(this.container, 'invalid-field');
    }
    getRawValue() {
        var me = this,
            select = me.select,
            value = select.options[select.selectedIndex].value,
            rawValue = value;
        return rawValue;
    }
    getErrorDisplayer() {
        var me = this,
            errorDisplayer = me.errorDisplayer
        return errorDisplayer;
    }
    show() {
        DOMHelper.removeClass(this.section, 'visible');
        DOMHelper.addClass(this.section, 'visible');
    }
    showFull() {
        DOMHelper.removeClass(this.section, 'visibleFull');
        DOMHelper.addClass(this.section, 'visibleFull');
    }
    hide() {
        DOMHelper.removeClass(this.section, 'visible');
        DOMHelper.removeClass(this.section, 'visibleFull');
    }
}
const DEFAULT_CONFIG = {
    selectors: {
        section: '[epago-container=section-form-installment]',
        select: '[epago-identifier=installment]',
        container: '[epago-container=field-installment]',
        errorDisplayer: '[epago-identifier=error-displayer-field-installment]',
        deferredSelect: '[epago-identifier=deferredInstallment]'
    }
}