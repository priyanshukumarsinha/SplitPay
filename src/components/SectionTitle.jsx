// The heading with the short orange line under it
const SectionTitle = ({ children }) => (
  <div className='relative'>
    <h2 className='text-base p-5 text-white mt-5'>{children}</h2>
    <div className='w-[50px] bg-primary p-[1px] absolute bottom-3 left-5'></div>
  </div>
)

export default SectionTitle
