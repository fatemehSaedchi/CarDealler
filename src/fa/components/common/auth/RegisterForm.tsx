import {useForm} from "react-hook-form";
import {Input, LoginModal} from "@/fa/components";
import {useModal} from "@/store/ModalContext";
import {useMutation} from "@tanstack/react-query";
import {registerApiCall} from "@/fa/api/Auth";
import {useUser} from "@/store/AuthContext";
import {toast} from "react-toastify";

interface FormData {
    fullName: string,
    email: string,
    phoneNumber: string,
    username: string,
    password: string
}

export function RegisterForm() {
    const {register, handleSubmit, formState: {errors}} = useForm<FormData>({
        defaultValues: {
            fullName: '',
            email: '',
            phoneNumber: '',
            username: '',
            password: ''
        },
        mode: "onTouched"
    })

    const {currentModal, openModal} = useModal()
    const mutate = useMutation({mutationFn: registerApiCall})
    const {onLogin, onLogout} = useUser()
    const onSubmit = (data: FormData) => {
        console.log(data)
        mutate.mutate(data, {
            onSuccess: (response) => {
                onLogin(response.jwt, response.user)
                toast.success("ثبت‌نام با موفقیت انجام شد.")
            }
        })
    }

    return (
        <>
            {currentModal === 'login' && <LoginModal/>}
            <form onSubmit={handleSubmit(onSubmit)} className="shadow-Xl px-5 py-8 md:p-12 rounded-2xl w-full max-w-xl lg:max-w-none mx-auto lg:w-[45%] bg-white text-sm lg:text-base grid gap-3">
                <Input register={register('fullName', {
                    required: "نام و نام خانوادگی را وارد کنید.",
                    minLength: {value: 4, message: "نام باید حداقل ۴ نویسه باشد"}
                })} type={'text'} label={"نام و نام خانوادگی"} errors={errors} {...{placeholder: "نام خود را وارد کنید"}}/>
                <Input register={register('email', {required: true})} type={'email'} label={"ایمیل"}
                       errors={errors} {...{placeholder: "ایمیل خود را وارد کنید"}}/>
                <Input register={register('phoneNumber', {
                    required: "شماره تلفن را وارد کنید.",
                    minLength: {value: 8, message: "شماره تلفن باید حداقل ۸ نویسه باشد"}
                })} type={'tel'} label={"تلفن"} errors={errors} {...{placeholder: "شماره تلفن را وارد کنید"}}/>
                <Input register={register('username', {required: true})} type={'text'} label={"نام کاربری"}
                       errors={errors} {...{placeholder: "نام کاربری را وارد کنید"}}/>
                <Input register={register('password', {
                    required: "رمز عبور را وارد کنید.",
                    minLength: {value: 8, message: "رمز عبور باید حداقل ۸ نویسه باشد"}
                })} type={'password'} label={"رمز عبور"} errors={errors} {...{placeholder: "رمز عبور را وارد کنید"}}/>
                <div className="flex flex-row gap-3">
                    <input type="checkbox" name="" id="termsCheck"/>
                    <label htmlFor="termsCheck" className="text-secondary-100">تأیید <span
                        className="text-primary-100 font-bold">شرایط و قوانین</span></label>
                </div>
                <div className={'flex text-secondary-100 mb-6 text-sm'}>
                    <span className={'hover:text-primary-100 cursor-pointer pl-1 font-medium'}
                          onClick={() => openModal('login')}>ورود</span>
                    <span className={'hover:text-primary-100 cursor-pointer pl-1 font-medium'} onClick={onLogout}>/ خروج</span>
                </div>
                <button className="w-full text-center bg-primary-100 p-4 rounded-2xl text-white font-bold"
                        type="submit">ثبت‌نام
                </button>
            </form>
        </>
    );
}